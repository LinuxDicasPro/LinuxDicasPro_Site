import React, {useCallback, useEffect, useState, useMemo, useRef} from "react";
import GenericCard from "../components/GenericCard";
import ArtigoMarkdown from "../components/ArtigoMarkdown.jsx";
import Buscador from "../components/Buscador.jsx";
import artigosData from "../assets/artigos.json";

const markdownFiles = import.meta.glob("../assets/artigos/*/*.md", {import: "default", query: "?raw"});

const Artigos = () => {
    const artigos = useMemo(() => artigosData || [], []);

    const getInitialArticle = () => {
        const params = new URLSearchParams(window.location.search);
        const artigoTitle = params.get("artigo");
        if (artigoTitle) {
            const decodedTitle = decodeURIComponent(artigoTitle);
            return artigos.find(a => a.title === decodedTitle) || null;
        }
        return null;
    };

    const [selectedArticle, setSelectedArticle] = useState(getInitialArticle);
    const [filteredArtigos, setFilteredArtigos] = useState(artigos);
    const [articleContent, setArticleContent] = useState("");

    const [isTransitioning, setIsTransitioning] = useState(false);
    const [direction, setDirection] = useState("forward"); // "forward" ou "backward"

    const isFirstRender = useRef(true);

    const openArticle = useCallback(async (artigo) => {
        isFirstRender.current = false;
        setDirection("forward");
        setIsTransitioning(true);

        setTimeout(async () => {
            setSelectedArticle(artigo);
            setArticleContent("");
            const path = `../${artigo.link}`;
            const loader = markdownFiles[path];
            if (loader) {
                try {
                    const md = await loader();
                    setArticleContent(md);
                } catch (err) {
                    console.error(err);
                }
            }
            const url = new URL(window.location);
            url.searchParams.set("artigo", encodeURIComponent(artigo.title));
            window.history.replaceState({}, "", url);

            setIsTransitioning(false);
        }, 250);
    }, []);

    const backToList = useCallback(() => {
        isFirstRender.current = false;
        setDirection("backward");
        setIsTransitioning(true);

        setTimeout(() => {
            setSelectedArticle(null);
            setArticleContent("");
            const url = new URL(window.location);
            url.searchParams.delete("artigo");
            window.history.replaceState({}, "", url);
            setIsTransitioning(false);
        }, 250);
    }, []);

    useEffect(() => {
        if (selectedArticle && articleContent === "") {
            const path = `../${selectedArticle.link}`;
            const loader = markdownFiles[path];
            if (loader) loader().then(setArticleContent);
        }
    }, [selectedArticle, articleContent]);

    const renderedCards = useMemo(() => (
        filteredArtigos.map((artigo) => (
            <GenericCard key={artigo.title} type="artigo" data={artigo} onClick={openArticle}/>
        ))
    ), [filteredArtigos, openArticle]);

    const getAnimClass = () => {
        if (isFirstRender.current) return "";

        if (isTransitioning) {
            return direction === "forward" ? "exit-to-left" : "exit-to-right";
        }
        return direction === "forward" ? "enter-from-right" : "enter-from-left";
    };

    const handleAnimationEnd = () => {
        console.log("Animation end");
        if (!isTransitioning) {
            isFirstRender.current = true;
            setDirection("");
        }
    };

    return (
        <>
            <div onAnimationEnd={handleAnimationEnd} className={`transition-container ${getAnimClass()}`}>
                {selectedArticle ? (
                    <div className="view-wrapper">
                        <ArtigoMarkdown
                            artigo={selectedArticle}
                            conteudo={articleContent}
                            onBack={backToList}
                            banner={selectedArticle.banner}
                        />
                    </div>
                ) : (
                    <div className="page">
                        <div className="view-wrapper">
                            <Buscador data={artigos} onFilter={setFilteredArtigos}/>
                            <div className="top-section">
                                {renderedCards}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>

    );
}

export default Artigos;