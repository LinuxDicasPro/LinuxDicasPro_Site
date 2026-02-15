import React, {useEffect, useState} from "react";
import '../css/Buscador.css'

const Buscador = ({data = [], onFilter}) => {
    const [searchTerm, setSearchTerm] = useState("");
    const [category, setCategory] = useState("todas");
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        setSearchTerm(params.get("busca") || "");
        setCategory(params.get("categoria") || "todas");
    }, []);

    useEffect(() => {
        const uniqueCategories = Array.from(
            new Set(
                data.flatMap((item) =>
                    (item.categories || "").split(",").map((c) => c.trim()).filter(Boolean)
                )
            )
        );
        setCategories(uniqueCategories);
    }, [data]);

    let executeFilter;
    executeFilter = (currentSearch, currentCategory) => {
        const term = currentSearch.toLowerCase();

        const filtered = data.filter((item) => {
            const titleMatch = item.title.toLowerCase().includes(term);
            const categoryMatch =
                currentCategory === "todas" ||
                (item.categories && item.categories.toLowerCase().includes(currentCategory.toLowerCase()));
            return titleMatch && categoryMatch;
        });

        onFilter(filtered);

        const params = new URLSearchParams(window.location.search);
        currentSearch ? params.set("busca", currentSearch) : params.delete("busca");
        currentCategory !== "todas" ? params.set("categoria", currentCategory) : params.delete("categoria");

        window.history.replaceState({}, "", `${window.location.pathname}?${params.toString()}`);
    };

    useEffect(() => {
        const handler = setTimeout(() => {
            executeFilter(searchTerm, category);
        }, 300);

        return () => clearTimeout(handler);
    }, [category, executeFilter, searchTerm]);

    const handleCategoryChange = (e) => {
        const newCat = e.target.value;
        setCategory(newCat);
        executeFilter(searchTerm, newCat);
    };

    return (
        <div className="buscador">
            <input
                type="text"
                placeholder="Buscar artigo..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="buscador-input"
            />
            <div className="buscador-select-wrapper">
                <select
                    value={category}
                    onChange={handleCategoryChange}
                    className="buscador-select"
                >
                    <option value="todas">Todos</option>
                    {categories.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                    ))}
                </select>
            </div>
        </div>
    );
};

export default Buscador;