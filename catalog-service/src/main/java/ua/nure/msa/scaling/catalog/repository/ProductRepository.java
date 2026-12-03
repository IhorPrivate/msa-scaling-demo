package ua.nure.msa.scaling.catalog.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import ua.nure.msa.scaling.catalog.model.NewProduct;
import ua.nure.msa.scaling.catalog.model.Product;

/** Access to table {@code catalog.products} (the schema comes from the role's search_path). */
@Repository
public class ProductRepository {

    private final JdbcClient jdbcClient;

    public ProductRepository(JdbcClient jdbcClient) {
        this.jdbcClient = jdbcClient;
    }

    public List<Product> findAll() {
        return jdbcClient.sql("select id, sku, name, price, stock from products order by id")
                .query(Product.class)
                .list();
    }

    public Optional<Product> findById(long id) {
        return jdbcClient.sql("select id, sku, name, price, stock from products where id = :id")
                .param("id", id)
                .query(Product.class)
                .optional();
    }

    public Product insert(NewProduct product) {
        return jdbcClient.sql("""
                        insert into products (sku, name, price, stock)
                        values (:sku, :name, :price, :stock)
                        returning id, sku, name, price, stock""")
                .param("sku", product.sku())
                .param("name", product.name())
                .param("price", product.price())
                .param("stock", product.stock())
                .query(Product.class)
                .single();
    }
}
