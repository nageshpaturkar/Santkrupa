package in.revnita.repository;

import in.revnita.model.PrintingProduct;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PrintingProductRepository extends JpaRepository<PrintingProduct, Long> {
    List<PrintingProduct> findByCategory(String category);
}
