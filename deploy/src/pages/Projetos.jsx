import React, {useCallback, useEffect, useRef, useState, useMemo} from "react";
import GenericCard from "../components/GenericCard";
import ArtigoMarkdown from "../components/ArtigoMarkdown.jsx";
import projetosData from "../assets/projetos.json";

const markdownFiles = import.meta.glob("../assets/projetos/*/*.md", {import: "default", query: "?raw"});

const Projetos = () => {
    const projetos = useMemo(() => projetosData || [], []);

    const getInitialProjeto = () => {
        const params = new URLSearchParams(window.location.search);
        const projetoTitle = params.get("projeto");
        if (projetoTitle) {
            const decodedTitle = decodeURIComponent(projetoTitle);
            return projetos.find(p => p.title === decodedTitle) || null;
        }
        return null;
    };

    const [selectedProjeto, setSelectedProjeto] = useState(getInitialProjeto);
    const [conteudoContent, setConteudoContent] = useState("");

    const [isTransitioning, setIsTransitioning] = useState(false);
    const [direction, setDirection] = useState("");

    const isFirstRender = useRef(true);

    const handleOpenProjeto = useCallback(async (projeto) => {
        isFirstRender.current = false;
        setDirection("forward");
        setIsTransitioning(true);

        setTimeout(async () => {
            setSelectedProjeto(projeto);
            setConteudoContent("");

            const path = `../${projeto.link}`;
            const loader = markdownFiles[path];
            if (loader) {
                try {
                    const md = await loader();
                    setConteudoContent(md);
                } catch (err) {
                    console.error(err);
                }
            }

            const url = new URL(window.location);
            url.searchParams.set("projeto", encodeURIComponent(projeto.title));
            window.history.replaceState({}, "", url);

            setIsTransitioning(false);
        }, 250);
    }, []);

    const backToList = useCallback(() => {
        isFirstRender.current = false;
        setDirection("backward");
        setIsTransitioning(true);

        setTimeout(() => {
            setSelectedProjeto(null);
            setConteudoContent("");

            const url = new URL(window.location);
            url.searchParams.delete("projeto");
            window.history.replaceState({}, "", url);

            setIsTransitioning(false);
        }, 250);
    }, []);

    // Carregamento inicial caso venha via URL direto
    useEffect(() => {
        if (selectedProjeto && conteudoContent === "") {
            const path = `../${selectedProjeto.link}`;
            const loader = markdownFiles[path];
            if (loader) loader().then(setConteudoContent);
        }
    }, [selectedProjeto, conteudoContent]);

    const getAnimClass = () => {
        if (isFirstRender.current || !direction) return "";
        if (isTransitioning) {
            return direction === "forward" ? "exit-to-left" : "exit-to-right";
        }
        return direction === "forward" ? "enter-from-right" : "enter-from-left";
    };

    const handleAnimationEnd = () => {
        if (!isTransitioning) {
            isFirstRender.current = true;
            setDirection("");
        }
    };

    const renderedList = useMemo(() => (
        projetos.map((p) => (
            <GenericCard
                key={p.title}
                type="projeto"
                data={p}
                onClick={() => handleOpenProjeto(p)}
            />
        ))
    ), [projetos, handleOpenProjeto]);

    return (
        <>
            <div onAnimationEnd={handleAnimationEnd} className={`transition-container ${getAnimClass()}`}>
                {selectedProjeto ? (
                    <div className="view-wrapper">
                        <ArtigoMarkdown
                            artigo={{
                                title: selectedProjeto.title,
                                categories: "",
                                date: "",
                            }}
                            conteudo={conteudoContent}
                            onBack={backToList}
                            banner={selectedProjeto.banner}
                        />
                    </div>
                ) : (
                    <div className="page">
                        <div className="view-wrapper">
                            <div className="top-section top-column">
                                {renderedList}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}

export default Projetos;
