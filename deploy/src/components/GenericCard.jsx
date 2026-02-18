import { memo, useMemo } from "react";
import '../css/GenericCard.css'

const banners = import.meta.glob("../assets/*/*/banner.webp", { eager: true });
const bannerMap = Object.fromEntries(
    Object.entries(banners).map(([path, module]) => [path.replace('../', ''), module.default])
);

const GenericCard = ({ type, data, onClick }) => {
    const bannerUrl = bannerMap[data.banner] || data.banner;

    const categoryTags = useMemo(() => {
        if (!data.categories) return [];
        return data.categories.split(',').map(cat => cat.trim());
    }, [data.categories]);

    switch (type) {
        case "projeto":
            return (
                <div className="generic-card">
                    <div className="generic-card-projeto" onClick={() => onClick(data.link)}>
                        <img src={String(bannerUrl)} alt={data.title} loading="lazy" decoding="async"/>
                        <div className="card-content">
                            <h2>{data.title}</h2>
                            <p>{data["subtitle"]}</p>
                        </div>
                    </div>
                </div>
            );

        case "artigo":
            return (
                <div className="generic-card">
                    <div className="generic-card-artigo" onClick={() => onClick(data)}>
                        <img src={String(bannerUrl)} alt={data.title} loading="lazy" decoding="async"/>
                        <div className="card-content">
                            <div className="generic-card-categories">
                                {categoryTags.map((cat, index) => (
                                    <span key={index} className="category-tag">{cat}</span>
                                ))}
                            </div>
                            <h3>{data.title}</h3>
                            <p>{data.date}</p>
                        </div>
                    </div>
                </div>
            );

        case "produto":
            return (
                <div className="generic-card">
                    <a href={data.link} target="_blank" rel="noopener noreferrer nofollow external sponsored">
                        <div className="generic-card-produto">
                            <img src={data["link_imagem"]} alt={data["nome"]} loading="lazy" decoding="async"/>
                            <div className="card-content">
                                <h3>{data["nome"]}</h3>
                                <p>{data["descricao"]}</p>
                            </div>
                        </div>
                    </a>
                </div>
            );

        default:
            return null;
    }
};

export default memo(GenericCard);
