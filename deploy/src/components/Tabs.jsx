import React, {useEffect, useState, useMemo} from 'react';
import '../css/SideMenu.css'
import icon from "../assets/menu.svg";

const Tabs = ({children, defaultIndex = 0}) => {
    // 1. Extraímos as abas primeiro para poder pesquisar o índice na URL
    const tabs = useMemo(() =>
        React.Children.toArray(children).filter(
            (child) => React.isValidElement(child) && child.type.displayName === 'Tab'
        ), [children]
    );

    // 2. Função para descobrir o índice correto ANTES de renderizar
    const getInitialIndex = () => {
        const params = new URLSearchParams(window.location.search);
        const tabParam = params.get("tab");

        if (tabParam) {
            const index = tabs.findIndex(
                (t) => t.props.label.toLowerCase().replace(/\s+/g, "") === tabParam.toLowerCase()
            );
            if (index >= 0) return index;
        }
        return defaultIndex;
    };

    // 3. Inicializamos o estado já com o índice da URL
    const [activeIndex, setActiveIndex] = useState(getInitialIndex);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 600);
    const [menuOpen, setMenuOpen] = useState(false);

    const panels = React.Children.toArray(children).filter(
        (child) => React.isValidElement(child) && child.type.displayName === 'TabPanel'
    );

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 600);
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    const handleTabClick = (index, label) => {
        setActiveIndex(index);
        setMenuOpen(false);

        const url = new URL(window.location);
        url.searchParams.set("tab", label.toLowerCase().replace(/\s+/g, ""));
        window.history.replaceState({}, "", url);
    };

    return (
        <div className="tabs-container">
            {isMobile ? (
                <div>
                    <div className="menu-toggle-wrapper">
                        <button className="menu-toggle"
                                onClick={() => setMenuOpen((prev) => !prev)}
                                aria-expanded={menuOpen} aria-label="Alternar Abas">
                            <img src={String(icon)} alt="Menu" className="icone-voltar"/>
                        </button>
                    </div>
                    <nav className={`side-menu ${menuOpen ? "open" : ""}`}>
                        <ul>
                            {tabs.map((tab, index) => (
                                <li
                                    key={index}
                                    className={index === activeIndex ? "active" : ""}
                                    onClick={() => handleTabClick(index, tab.props.label)}
                                >
                                    {tab.props.icon &&
                                        <img src={tab.props.icon} alt={tab.props.label} className="tab-icon"/>}
                                    {tab.props.label}
                                </li>
                            ))}
                        </ul>
                    </nav>
                </div>
            ) : (
                <ul className="tabs-list">
                    {tabs.map((tab, index) =>
                        React.cloneElement(tab, {
                            key: index,
                            isActive: index === activeIndex,
                            onClick: () => handleTabClick(index, tab.props.label),
                        })
                    )}
                </ul>
            )}

            <div className="tabs-content">
                {panels.map((panel, index) => (
                    <div
                        key={index}
                        style={{ display: index === activeIndex ? "block" : "none" }}
                    >
                        {panel}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Tabs;