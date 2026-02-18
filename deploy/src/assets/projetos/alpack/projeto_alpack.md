# ALPack - Alpine Linux SandBox Packager

## Gerencie Ambientes Alpine e Compile Binários Estáticos com Simplicidade

**ALPack** é uma ferramenta desenvolvida em Rust projetada para criar e gerenciar
vários ambientes *rootfs* do **Alpine Linux** de forma prática e reproduzível.
Ele usa para isso ferramentas como **proot** ou **bubblewrap (bwrap)**. Foi pensado 
especificamente para ser distribuído como **binário estático**, ou seja,
sem dependências dinâmicas no host, facilitando o uso em cenários de CI,
máquinas de desenvolvedor e ambientes isolados. 

Ele foi criado especialmente para compilação de binário estático. Portanto, ele foi
feito para gerar um rootfs completo e pronto para trabalhar com builds e
desenvolvimento de pacotes e compilação de binários estáticos. Porém, há parâmetros
que podem ser usados para configuração de um ambiente mínimo caso seja necessário,
o que amplia o uso da ferramenta para outros fins.

ALPack é uma ferramenta pensada para simplicidade e eficiência. Ele é uma ferramenta que: 
- **Não exige dependências** para ser distribuído, pois possui um sistema automatizado
  para detectar se o `proot` ou bubblewrap `(bwrap)` está instalado e
  instalado-os logo em seguida se não estiverem instaladosno sistema.
- **Oferece um ambiente Alpine isolado** ideal para compilar binários estáticos,
testar APKBUILDs e criar pacotes reprodutíveis.

A combinação de rootfs leve, suporte a `proot`/`bwrap` e utilitários integrados,
principalmente para gerenciamento de APKBUILDs em repositório de sources do Alpine,
torna o ALPack uma opção prática para desenvolvedores e pipelines de CI.

![](alpack-run.gif)

## Objetivo

- Fácil portabilidade;
- Ser simples, prático e autossuficiente;
- Pode ser usado como ambiente Alpine em sandbox;
- Feito para testar e trabalhar com **APKBUILDs** mesmo fora do Alpine Linux;
- Especialmente criado para **compilação de binários estáticos**.

## Principais Funcionalidades

- Criar e manter um ambiente Alpine Linux pronto para desenvolvimento de pacotes;
- Suporte a criação e manutenção de vários ambientes Alpine Linux.
- Suporte a execução de comandos dentro do rootfs via `proot` ou `bwrap`;
- Instalação e gerenciamento de pacotes usando um wrapper do `apk` dentro do rootfs;
- Ferramentas para pesquisar e baixar `aports` e compilar **APKBUILDs** via `builder`;
- Também com suporte para pesquisa e download no repositório **Adélie Package Tree**
  para compilar no Alpine Linux.

## 🚀 Uso

```bash
ALPack <parâmetro> [opções] [--] [ARGS...]
```

## 📌 Parâmetros Disponíveis

- **setup** ➔ Instalação e reinstalação o ambiente rootfs;
- **run** ➔ Execução de comandos dentro do rootfs;
- **config** ➔ Exibição ou modificação de configurações da ferramenta;
- **aports** ➔ Gerenciador de download integrado para os sources do repositório *aports*;
- **aptree** ➔ Gerenciador de download integrado para o *Adélie Package Tree*;
- **builder** ➔ Utilitário para construir pacotes APK para instalação no ambiente Alpine;
- **apk** ➔ Wrapper para o gerenciador de pacotes `apk`;  
- **add | install <ARGS>** ➔ Instala pacotes no rootfs (alias para `apk add`);
- **del | remove <ARGS>** ➔ Remove pacotes do rootfs (alias para `apk del`);
- **-s, search <ARGS>** ➔ Busca pacotes disponíveis (alias para `apk search`);
- **-u, update** ➔ Atualiza o rootfs (alias para `apk update && apk upgrade`);
- **fix** ➔ Tenta corrigir pacotes quebrados (alias para `apk fix`);

## ⚙️ Opções por parâmetro

### 📌 Setup
- `--no-cache` ➔ Desabilita cache;
- `-r, --reinstall` ➔ Reinstala o ambiente rootfs;  
- `--edge` ➔ Usa o repositório *edge* para a configuração do ambiente; 
- `--minimal` ➔ Instala apenas o sistema rootfs básico;
- `--mirror=<URL>` ➔ Define um mirror rootfs do Alpine;
- `--cache=<DIR>` ➔ Define diretório de cache;
- `-R, --rootfs=<DIR>` ➔ Define o diretório para o rootfs;

### 📌 Run
- `-0, --root` ➔ Executa com privilégios de root (simulado pelo próprio `proot` ou `bwrap`);  
- `-i, --ignore-extra-binds` ➔ Ignora binds adicionais  
- `-n, --no-groups` ➔ Ignora bind de `/etc/passwd` e `/etc/groups`;
- `-b, --bind-args <ARGS>` ➔ Montagens extras;
- `-c, --command <CMD>` ➔ Comandos a serem executados no rootfs;
- `-R, --rootfs=<DIR>` ➔ Define o diretório para o rootfs;

### 📌 Config
- `--use-proot` ➔ Configura o **proot** para o rootfs (padrão);
- `--use-bwrap` ➔ Configura o **bubblewrap** para o rootfs; 
- `--use-latest-stable` ➔ Usa por padrão, a release *latest-stable* (padrão);
- `--use-edge` ➔ Usa por padrão, a release *edge*;  
- `--cache-dir=<DIR>` ➔ Define o diretório de cache;
- `--output-dir=<DIR>` ➔ Define o diretório de saída;
- `--rootfs-dir=<DIR>` ➔ Define o diretório para o rootfs;
- `--default-mirror=<URL>` ➔ Define um mirror padrão;

### 📌 Aports
- `-u, --update` ➔ Atualiza a base de dados local;
- `-s, --search=<PKG>` ➔ Busca pacotes na base de dados do *aports*;
- `-g, --get=<PKG>` ➔ Baixa um APKBUILD do repositório do *aports* no git;
- `-R, --rootfs=<DIR>` ➔ Define o diretório para o rootfs;

### 📌 Aptree
- `-u, --update` ➔ Atualiza a base de dados local;
- `-s, --search=<PKG>` ➔ Busca pacotes na base de dados do *Adélie Package Tree*;
- `-g, --get=<PKG>` ➔ Baixa um APKBUILD do repositório do *Adélie Package Tree* no git;
- `-R, --rootfs=<DIR>` ➔ Define o diretório para o rootfs;

### 📌 Builder
- `-a, --apkbuild=<APKBUILD>` ➔ Selecionar vários APKBUILDs ou diretórios
  contendo um APKBUILD;
- `-R, --rootfs=<DIR>` ➔ Define o diretório para o rootfs;

## 🌍 Variáveis de Ambiente

- `ALPACK_ARCH` ➔ Arquitetura alvo (`x86_64`, `aarch64`, etc.);
- `ALPACK_ROOTFS` ➔ Caminho para o rootfs usado pelo ALPack;
- `ALPACK_CACHE` ➔ Caminho para o cache usado pelo ALPack;

## Por que usar ALPack para Compilar Binários Estáticos?

Compilar binários estáticos tem grande vantagem quando você precisa distribuir
um executável que não dependa da libc do host ou de bibliotecas dinâmicas.
ALPack facilita esse processo porque:

- Fornece um **rootfs Alpine pronto e previsível** para compilação, ou um ambiente mínimo
  onde você pode ter controle sobre as ferramentas de build usadas;
- Isola o build do sistema host, ou seja, a compilação é feita sem sujar o sistema
  ou depender de toolchains locais;
- O ALPack é distribuído como um binário estático, simplificando a portabilidade
  da própria ferramenta para qualquer ambiente sem instalar várias dependências;
- O Alpine Linux possui as bibliotecas estáticas que o `c/cpp` precisa para compilar
  seus binários estáticos. 

## Preview

![](alpack-setup.gif)

![](alpack-aports.gif)

![](alpack-config.gif)

## Exemplos Básicos

Abaixo um fluxo prático, pensado para ser direto e repetível.

### 1) Como Preparar o Ambiente Rootfs

Primeiramente, você pode começar com um ambiente padrão. Use `--edge` se quiser trabalhar
também com APKBUILD (recomendado pela documentação para build no alpine).

```bash
$ ALPack setup --edge 
```

### 2) Como Executar um Comando dentro do Rootfs

Pode ser executado comandos de diferentes formas. Opcionalmente, use `--`, se precisar
distinguir parâmetros usados no ALPack de comandos a serem executados. O parâmetro `-c`
também é opcional e pode ser útil em alguns casos.

```bash
$ ALPack run -- cat /etc/os-release
$ ALPack run -c "cat /etc/os-release"
```

### 3) Exemplo de como Montar/Fornecer o Código-Fonte ao Rootfs

Você pode fazer o bind do diretório de seu projeto no host dentro do rootfs
com `--bind-args` como esse exemplo:

```bash
$ ALPack run --b "--bind /home/usuario/projeto:/src" -c "cd /src && ./build.sh"
```

Esse exemplo pode ser mais útil em situações em que seu projeto não está na home.

### 4) Como Compilar com Flags de Link Estático

Segue alguns exemplos para C/C++:

```bash
# Exemplo mais forçado que existe
PKG_CONFIG="pkg-config --static" \
CFLAGS="-static" \
LDFLAGS="-static" \
./configure --disable-shared --enable-static

# -all-static é opcional, mas as vezes é essencial
make LDFLAGS="-all-static"
```

Após a compilação, verifique se o binário é realmente estático:

```bash
$ ldd binario-estatico
## not a dynamic executable
## statically linked

$ file binario-estatico 
## ELF 64-bit LSB executable, x86-64, version 1 (SYSV), statically linked,... 
## ELF 64-bit LSB pie executable, x86-64, version 1 (SYSV), static-pie linked,...
```

Removendo símbolos desnecessários: 

```bash
$ strip --strip-all binario-estatico
```

## Notas sobre **proot** vs **bubblewrap** (bwrap)

- **proot**: implementa chroot/sandbox através de emulação de chamadas de sistema
no espaço do usuário. Funciona em praticamente qualquer distribuição e não exige
suporte do kernel (sem user namespaces).
- **bwrap (bubblewrap)**: usa user namespaces e recursos do kernel para isolamento real;
pode ser mais eficiente e mais seguro, porém requer suporte do kernel e permissões
adequadas.

ALPack permite escolher entre os dois via `config` (`--use-proot` ou `--use-bwrap`).
