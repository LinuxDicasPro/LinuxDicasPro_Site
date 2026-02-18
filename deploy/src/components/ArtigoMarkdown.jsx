import { memo, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { nightOwl } from 'react-syntax-highlighter/dist/esm/styles/prism';
import icon from "../assets/back.svg";
import '../css/ArtigoMarkdown.css';
import '../css/ArtigoMD.css';

const rawImages = import.meta.glob("../assets/*/*/*.{webp,gif}", { eager: true });
const imagesMap = Object.fromEntries(
    Object.entries(rawImages).map(([path, module]) => {
        const key = path.replace('../', '');
        return [key, module.default];
    })
);

const ImageRenderer = ({ src, alt }) => {
    const cleanSrc = src.startsWith('./') ? src.substring(2) : src;
    const finalSrc = imagesMap[cleanSrc] ||
        Object.entries(imagesMap).find(([path]) => path.endsWith(cleanSrc))?.[1] ||
        src;

    return (
        <img
            src={finalSrc}
            alt={alt || ''}
            className="artigo-markdown-image"
            loading="lazy"
        />
    );
};

const ArtigoMarkdown = ({ artigo, conteudo, onBack, banner }) => {
    const bannerUrl = useMemo(() => {
        if (!banner) return null;
        return imagesMap[banner] ||
            Object.entries(imagesMap).find(([path]) => path.endsWith(banner))?.[1] ||
            banner;
    }, [banner]);

    const customComponents = useMemo(() => ({
        img: ImageRenderer,
        code({ className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '');
            const isInline = !className;

            return !isInline && match ? (
                <SyntaxHighlighter
                    style={nightOwl}
                    language={match[1]}
                    PreTag="div"
                    customStyle={{
                        backgroundColor: '#191e26',
                        border: '1px solid #313c49',
                        padding: '18px 18px 12px 18px',
                        borderRadius: '8px',
                    }}
                    {...props}
                >
                    {String(children).replace(/\n$/, '')}
                </SyntaxHighlighter>
            ) : (
                <code className={className} {...props}>
                    {children}
                </code>
            );
        }
    }), []);

    return (
        <>
            <div className="artigo-markdown-wrapper-header">
                <div className="artigo-markdown-voltar-wrapper">
                    <button onClick={onBack} className="artigo-markdown-voltar">
                        <img src={String(icon)} alt="Voltar" className="icone-voltar" />
                    </button>
                </div>
            </div>
            <div className="artigo-markdown-scroll">
                <div className="artigo-markdown">
                    <div className="artigo-markdown-border">
                        {bannerUrl && (
                            <img className="artigo-markdown-banner" src={bannerUrl} alt={artigo.title}/>
                        )}

                        <div className="generic-card-artigo artigo-markdown-content">
                            {artigo.categories && (
                                <div className="generic-card-categories">
                                    {String(artigo.categories).split(',').map((cat, index) => (
                                        <span key={index} className="artigo-md-tag">
                                        {cat.trim()}
                                    </span>
                                    ))}
                                </div>
                            )}
                            <h1>{artigo.title}</h1>
                            {artigo.date && (<p>{artigo.date}</p>)}
                        </div>

                        <div className="artigo-md">
                            <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                components={customComponents}
                            >
                                {conteudo}
                            </ReactMarkdown>
                        </div>
                    </div>
                </div>
            </div>
        </>

    );
};

export default memo(ArtigoMarkdown);