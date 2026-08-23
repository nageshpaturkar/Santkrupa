package in.revnita.controller;

import in.revnita.exception.ResourceNotFoundException;
import in.revnita.model.PrintingProduct;
import in.revnita.repository.PrintingProductRepository;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final PrintingProductRepository productRepository;

    public ProductController(PrintingProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @GetMapping
    public List<PrintingProduct> getAllProducts() {
        return productRepository.findAll();
    }

    @GetMapping("/{id}")
    public PrintingProduct getProductById(@PathVariable Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
    }

    @PostMapping
    public PrintingProduct createProduct(@RequestBody PrintingProduct product) {
        return productRepository.save(product);
    }

    @PutMapping("/{id}")
    public PrintingProduct updateProduct(@PathVariable Long id, @RequestBody PrintingProduct productDetails) {
        PrintingProduct product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));

        product.setName(productDetails.getName());
        product.setDescription(productDetails.getDescription());
        product.setPricePerUnit(productDetails.getPricePerUnit());
        product.setImageUrl(productDetails.getImageUrl());
        product.setCategory(productDetails.getCategory());

        return productRepository.save(product);
    }

    @DeleteMapping("/{id}")
    public void deleteProduct(@PathVariable Long id) {
        PrintingProduct product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        productRepository.delete(product);
    }
}
