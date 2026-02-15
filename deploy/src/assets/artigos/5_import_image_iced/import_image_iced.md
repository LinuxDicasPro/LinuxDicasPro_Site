[Iced,Rust]::
# Importando imagens corretamente no iced

No iced, a interface gráfica que adota um modelo declarativo para construção de
interfaces gráficas. Nesse modelo, a aplicação descreve *como* a interface deve ser,
e o runtime do iced se encarrega de aplicar apenas as mudanças necessárias no backend
gráfico. Essa arquitetura influencia diretamente **onde carregar dados**,
**onde criar recursos gráficos** e **como utilizá-los na função `view`**.

Este artigo descreve detalhadamente o fluxo correto para importar e exibir imagens
usando `iced::widget::image::Handle`, explicando o papel do estado, do `update` e
da `view`, além de mostrar como o ciclo de execução do iced influencia essa
decisão arquitetural. Nesse cenário, será apresentado dois códigos completos:
um que carrega a imagem durante a renderização e outro que carrega a imagem no
estado da aplicação. A partir deles, explicamos em detalhes por que um fluxo é
problemático e por que o outro está alinhado com a arquitetura do iced.

## O papel do `image::Handle`

O tipo `iced::widget::image::Handle` representa um **identificador de imagem**
utilizado pelo sistema de renderização do iced. Ele não é apenas um vetor de
bytes: trata-se de um objeto que referencia um recurso gráfico que pode ser
reutilizado entre múltiplas renderizações.

Características importantes do `Handle`:

- Pode ser criado a partir de bytes (`Handle::from_bytes`) ou caminho (`Handle::from_path`);
- Pode ser clonado de forma eficiênte;

## O ciclo de execução do iced

Para entender o local correto de carregamento da imagem, é fundamental entender
o fluxo básico de uma aplicação iced:

1. Um evento ocorre (mouse, teclado, redraw, resize, etc;
   aqui estamos considerando o subscription ativado por padrão)
2. O evento é convertido em uma `Message`
3. A função `update` recebe essa mensagem e pode modificar o estado
4. Após o `update`, a função `view` é chamada
5. A `view` retorna uma nova descrição completa da interface
6. O iced compara essa descrição com a anterior e atualiza apenas o que mudou

Um ponto essencial:

- **A função `view` é sempre executada por completo**
- A otimização acontece depois, no diff interno do iced

Portanto, tudo que estiver dentro da `view` pode ser executado muitas vezes ao
longo da vida da aplicação.

## Separação de responsabilidades

No modelo do iced, cada parte do código tem um papel bem definido:

### `state`

- Armazena dados persistentes da aplicação;
- Guarda informações necessárias para renderizar a interface;
- Deve conter recursos reutilizáveis, como imagens;

### `update`

- Executa lógica da aplicação;
- Reage a mensagens;
- Modifica o estado;
- Pode executar operações de sistema, como leitura de arquivos;

### `view`

- Descreve a interface a partir do estado atual;
- Não deve executar lógica pesada;
- Não deve acessar o sistema de arquivos;
- Não deve criar recursos persistentes;

Essa separação é a base para o uso correto de imagens no iced.

## Código exemplo — carregando a imagem na `view`

O primeiro exemplo mostra uma aplicação completa onde a leitura do arquivo da imagem
e a criação do `image::Handle` acontecem diretamente dentro da função `view`.

```rust
use iced::widget::image::Handle;
use iced::widget::{Column, Image, column};
use iced::{ContentFit, Element, Event, Subscription, Task, event, window, Size};

#[derive(Debug, Clone)]
enum Message {
    // Mensagem para o Update
    EventOccurred(Event),
}

pub fn main() -> iced::Result {
    // Aqui utilizamos um estado simples (u64::default),
    // que não armazena informações da interface ou recursos gráficos.
    iced::application(u64::default, update, view)
        .window(window::Settings {
            size: Size::new(400.0, 400.0),
            ..Default::default()
        })
        .subscription(subscription)
        .run()
}

// A aplicação registra uma Subscription para ouvir eventos do sistema.
// Cada evento registrado é recebido pela subscription
// (movimento do mouse, teclas digitadas, redimensionamento da janela).
fn subscription(_state: &u64) -> Subscription<Message> {
    Subscription::batch(vec![
        // Esse evento é enviado como EventOccurred para a função update.
        event::listen().map(Message::EventOccurred)
    ])
}

fn update(_value: &mut u64, message: Message) -> Task<Message> {
    match message {
        // O Update geralmente é usado para atualizar o estado.
        // Depois do Update, a função view é que vai reconstruir a interface.
        Message::EventOccurred(_event) => Task::none(),
    }
}

fn view(_value: &u64) -> Column<Message> {
    // RESULTADO: Cada evento recria a imagem sempre do zero.
    // O View reconstrói a interface e o iced redesenha o que foi alterado.
    let path = std::path::PathBuf::from("assets/image.png");
    let icon_widget: Element<Message> = match std::fs::read(&path) {
        Ok(bytes) => {
            let handle = Handle::from_bytes(bytes);

            Image::new(handle)
                .content_fit(ContentFit::ScaleDown)
                .width(512)
                .height(512)
                .into()
        }
        Err(_) => iced::widget::text("").into(),
    };
    column![
        icon_widget,
    ]
        .into()
}
```

## Por que esse fluxo é problemático

### A `view` é executada repetidamente

No iced, a função `view` é chamada sempre que:

- um evento ocorre (mouse, teclado, resize, etc.) caso o subscription esteja ativo;
- o estado é atualizado;
- a janela precisa ser redesenhada;

Isso significa que a `view` pode ser executada milhares de vezes ao longo
da vida da aplicação.

### Operações de sistema dentro da `view`

Nesse código, a `view` executa:

- definição de caminho de arquivo;
- leitura do sistema de arquivos (`std::fs::read`);
- criação de um `image::Handle`;

Essas operações não fazem parte apenas da descrição da interface. Elas introduzem
custo, dependência externa e efeitos colaterais dentro de uma função que deveria
ser puramente declarativa, ou seja, rápida e determinística.

### Criação repetida do `image::Handle`

Cada vez que a `view` é executada:

- os bytes da imagem são lidos novamente;
- um novo `Handle` é criado;
- o backend gráfico recebe um novo identificador de imagem;

O `Handle` não persiste entre renderizações. Ele existe apenas durante a execução
atual da `view`, o que impede o reaproveitamento do recurso gráfico. Isso
significa que essas operações são repetidas desnecessariamente ao longo do tempo.

### Mistura de responsabilidades

Nesse fluxo, a `view`:

- cria dados;
- inicializa recursos;
- descreve a interface;

Isso quebra a separação clara entre estado, lógica e renderização proposta pelo iced.
A `view` deixa de ser apenas uma descrição da interface e passa a misturar
responsabilidades que pertencem ao `update` ou à inicialização da aplicação.

## Código exemplo — carregando a imagem no estado

O segundo exemplo reorganiza o mesmo comportamento, mas movendo o carregamento da
imagem para o estado da aplicação.

```rust
use iced::widget::image::Handle;
use iced::widget::{Column, Image, column};
use iced::{ContentFit, Element, Event, Subscription, Task, event, window, Size};

#[derive(Debug, Clone)]
enum Message {
    // Mensagem para o Update
    EventOccurred(Event),
}

#[derive(Debug, Default)]
struct State {
    // Agora Temos um Estado
    // O derive Default, garante que o estado vai começar com image: None.
    image: Option<Handle>,
}

pub fn main() -> iced::Result {
    // Aqui utilizamos uma struct de estado própria para armazenar a imagem.
    // Essa struct é capaz de manter dados entre ciclos da aplicação.
    iced::application(State::default, update, view)
        .window(window::Settings {
            size: Size::new(400.0, 400.0),
            ..Default::default()
        })
        .subscription(subscription)
        .run()
}

// Os eventos são capturados pela Subscription
fn subscription(_state: &State) -> Subscription<Message> {
    Subscription::batch(vec![
        // Os evento são enviados para o Update.
        event::listen().map(Message::EventOccurred)
    ])
}

fn update(state: &mut State, message: Message) -> Task<Message> {
    match message {
        Message::EventOccurred(_event) => {
            // IMPORTANTE: Verifica se o Image ainda está nulo, o que significa
            // que a imagem ainda não foi criada.
            if state.image.is_none() {
                let path = std::path::PathBuf::from("assets/image.png");

                if let Ok(bytes) = std::fs::read(path) {
                    // A leitura do arquivo só ocorre durante a atualização do estado.
                    // O Handle é criado apenas uma vez e salvo no estado.
                    state.image = Some(Handle::from_bytes(bytes));
                }
            }

            Task::none()
        }
    }
}

// Após o update, a função view é chamada.
fn view(state: &State) -> Column<Message> {
    let icon_widget: Element<Message> = if let Some(handle) = &state.image {
        // O widget Image é criado a partir de um clone do Handle armazenado.
        // A Column é construída usando apenas os dados presentes no estado.
        // Em execuções futuras da view, o mesmo Handle armazenado é reutilizado.
        // Quando o View reconstruir a interface e o iced não vai redesenhar a imagem.
        Image::new(handle.clone())
            .content_fit(ContentFit::ScaleDown)
            .width(512)
            .height(512)
            .into()
    } else {
        iced::widget::text("").into()
    };

    column![
        icon_widget,
    ]
        .into()
}
```

## Por que esse fluxo está alinhado com o iced

### O estado armazena recursos persistentes

O padrão recomendado é armazenar o `image::Handle` diretamente no estado da aplicação.
Nesse caso, `image::Handle` passa a fazer parte do estado da aplicação.
Isso significa que:

- o recurso gráfico é criado uma única vez;
- o identificador persiste entre múltiplas renderizações;
- a imagem acompanha o ciclo de vida do estado, ficando disponível para 
  todas as renderizações futuras;

### O carregamento acontece fora da renderização

A leitura do arquivo e a criação do `Handle` acontecem no `update`, normalmente na
primeira mensagem recebida ou durante a inicialização.

Esse é o local destinado a:

- reagir a mensagens;
- executar lógica;
- modificar o estado;


O `update` verifica se o estado já possui a imagem. Caso não possua,
define o caminho do arquivo, lê os bytes da imagem, cria o `image::Handle`
e armazena o `Handle` no estado.

Esse processo garante que:

- O acesso ao sistema de arquivos ocorre fora da renderização;
- O recurso fica associado ao ciclo de vida do estado;

A `view` deixa de depender do sistema de arquivos e passa a ser apenas uma função
que transforma estado em interface.

### Uso do `clone` na `view`

A função `view` apenas consome o estado. O `Handle` armazenado no estado é clonado
antes de ser passado ao widget `Image`.

Pontos importantes:

- O clone do `Handle` não duplica a imagem;
- O clone apenas referencia o mesmo recurso gráfico;
- Esse padrão é seguro, eficiênte e esperado pelo design da API;

Quando a imagem ainda não está disponível, a `view` pode retornar um widget
alternativo (texto vazio, placeholder, etc.).

### Reconstrução da interface e diff interno

Embora a `view` seja reconstruída por completo a cada ciclo, o iced realiza
internamente um diff entre a árvore de widgets anterior e a nova. Apenas as
partes que realmente mudaram são atualizadas no backend gráfico.

Em resumo:
- A `view` sempre reconstrói toda a interface;
- O iced apenas redesenha o que mudou;
- Widgets podem ser recriados livremente;
- Recursos como imagens devem ser reutilizados via estado;

Isso torna seguro recriar widgets, desde que os recursos subjacentes sejam
reutilizados via estado.

## Resumo do fluxo correto

O fluxo recomendado para importar imagens no iced é:

1. Definir um campo no estado para armazenar o `image::Handle`;
2. Carregar a imagem no `update` ou na inicialização;
3. Criar o `Handle` apenas uma vez;
4. Armazenar o `Handle` no estado;
5. Clonar o `Handle` na `view` ao criar o widget `Image`;
6. Manter a `view` como uma função pura de descrição da interface;

## Conclusão

No iced, o uso correto de imagens depende diretamente do entendimento do ciclo
 `update → state → view`. A função `view` deve permanecer uma descrição pura da
 interface, enquanto o estado é responsável por armazenar dados e recursos reutilizáveis.

Carregar imagens diretamente na `view` introduz custo desnecessário, recriação de recursos
e mistura de responsabilidades. Ao mover o carregamento para o `update` e armazenar o
`image::Handle` no estado, a aplicação passa a seguir o modelo declarativo do iced de
forma clara e previsível. Em resumo, o `image::Handle` deve ser tratado como um recurso
persistente da aplicação, criado fora da renderização e reutilizado ao longo do tempo.

Seguindo esse modelo:

- a aplicação se mantém previsível;
- a renderização permanece eficiente;
- o código respeita a arquitetura declarativa do iced;

Esse padrão não se limita a imagens: ele se aplica a qualquer recurso gráfico ou dado que
precise persistir entre renderizações.

## Material de Apoio e Referências

- https://github.com/LinuxProativo/Iced_Image_Example
- https://docs.rs/iced/latest/iced/widget/image/struct.Image.html
