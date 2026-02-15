import ReactMarkdown from 'react-markdown';
import remarkGfm from "remark-gfm";
import {Prism as SyntaxHighlighter} from 'react-syntax-highlighter';
import {nightOwl} from 'react-syntax-highlighter/dist/esm/styles/prism';
import icon from "../assets/back.svg";
import '../css/ArtigoMarkdown.css';
import '../css/ArtigoMD.css';

const images = import.meta.glob("../assets/*/*/*.{webp,gif}", {eager: true});

const ImageRenderer = ({src, alt}) => {
    const normalizedSrc = src.startsWith('./') ? src.substring(2) : src;
    const imageKey = Object.keys(images).find(key => key.endsWith(normalizedSrc));
    const finalSrc = imageKey ? images[imageKey].default : src;

    return (
        <img
            src={finalSrc}
            alt={alt || ''}
            className="artigo-markdown-image"
            loading="lazy"
            style={{maxWidth: '100%', height: 'auto'}}
        />
    );
};

const ArtigoMarkdown = ({artigo, conteudo, onBack, banner}) => {
    const bannerUrl = banner && typeof banner === 'string' ? images[`../${banner}`]?.default || banner : banner;
    console.log("BANNER MAPEADO", bannerUrl);

    // noinspection JSUnusedGlobalSymbols
    const customComponents = {
        img: ImageRenderer,
        code({className, children, ...props}) {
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
                        fontSize: '0.95rem',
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
    };

    return (
        <div className="artigo-markdown-scroll">
            <div className="artigo-markdown">
                <div className="artigo-markdown-border">
                    <div className="artigo-markdown-voltar-wrapper">
                        <button className="artigo-markdown-voltar" onClick={onBack}>
                            <img src={String(icon)} alt="Voltar" className="icone-voltar"/>
                        </button>
                    </div>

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
    );
};

export default ArtigoMarkdown;