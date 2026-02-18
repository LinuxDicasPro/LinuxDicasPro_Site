import { useState, useMemo, useCallback } from "react";
import Comunicados from "../components/Comunicados";
import DistroItem from "../components/DistroItem";
import iconClose from "../assets/close.svg";
import distrosData from "../assets/distros.json";
import '../css/Welcome.css';
import '../css/ComunicadosModal.css';
import '../css/DistrosSidebar.css';

const distroIcons = import.meta.glob("../assets/icons/*.svg", { eager: true });
const iconMap = Object.fromEntries(
    Object.entries(distroIcons).map(([path, module]) => [
        path.split('/').pop(),
        module.default
    ])
);

const Inicio = () => {
    const [modalOpen, setModalOpen] = useState(false);

    const toggleModal = useCallback(() => {
        setModalOpen(prev => !prev);
    }, []);

    const distrosLista = useMemo(() => {
        return distrosData.map((distro) => ({
            ...distro,
            resolvedIcon: iconMap[distro["iconName"]] || null
        }));
    }, []);

    return (
        <div className="page">
            <div className="top-section">
                <div className="welcome">
                    <h2>Bem-Vindo 🚀</h2>
                    <p>
                        Um espaço para explorar o mundo Linux, com artigos detalhados, guias práticos e conteúdos
                        selecionados para ajudar iniciantes e usuários avançados a aproveitar ao máximo o sistema.
                    </p>
                    <p>
                        Indicações de produtos recomendados por meio de <b>Links de Afiliados</b>, cuidadosamente
                        selecionados para garantir qualidade e confiança. Ao adquirir algum produto por esses links,
                        você apoia o canal e ajuda a continuar produzindo conteúdo gratuito e de qualidade.
                    </p>
                    <p>
                        Acompanhe os projetos do canal, desenvolvidos para ajudar e agregar ao ecossistema <b>Linux</b>.
                    </p>
                    <div className="comunicados-button-wrapper">
                        <button className="comunicados-button" onClick={toggleModal}>
                            Comunicados e Dicas
                        </button>
                    </div>
                </div>
                <div className="welcome-comunicados">
                    <Comunicados />
                </div>
                <div className="distros-sidebar-container">
                    <h2 className="distros-title">Distros Recomendadas</h2>
                    <div className="distros-list">
                        {distrosLista.map((distro, index) => (
                            <DistroItem
                                key={`${distro.name}-${index}`}
                                icon={distro.resolvedIcon}
                                name={distro.name}
                                categories={distro.categories}
                                link={distro.link}
                            />
                        ))}
                    </div>
                </div>
            </div>
            {modalOpen && (
                <div className="comunicados-modal" onClick={toggleModal} role="dialog">
                    <div className="comunicados-modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="comunicados-modal-close-wrapper">
                            <button className="comunicados-modal-close" onClick={toggleModal}>
                                <img
                                    src={String(iconClose)}
                                    alt="Fechar"
                                    className="icone-voltar"
                                    decoding="async"
                                />
                            </button>
                        </div>
                        <Comunicados />
                    </div>
                </div>
            )}
        </div>
    );
};

export default Inicio;