import { useMemo } from "react";
import ItemList from "../components/ItemList";
import database from "../assets/database.json";

const Produtos = () => {
    const { amazon, mercadoLivre, shopee } = useMemo(() => {
        return {
            amazon: database?.produtos?.amazon || [],
            mercadoLivre: database?.produtos?.mercado_livre || [],
            shopee: database?.produtos?.shopee || []
        };
    }, []);

    return (
        <div className="page">
            <div className="top-section top-column">
                <ItemList
                    title="Recomendações da Amazon"
                    type="produto"
                    items={amazon}
                />
                <ItemList
                    title="Recomendações do Mercado Livre"
                    type="produto"
                    items={mercadoLivre}
                />
                <ItemList
                    title="Recomendações da Shopee"
                    type="produto"
                    items={shopee}
                />
            </div>
        </div>
    );
};

export default Produtos;
