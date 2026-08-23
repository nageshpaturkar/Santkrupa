package in.revnita.controller;

import in.revnita.dto.OrderRequest;
import in.revnita.exception.BadRequestException;
import in.revnita.exception.ResourceNotFoundException;
import in.revnita.model.Order;
import in.revnita.model.OrderStatus;
import in.revnita.model.PrintingProduct;
import in.revnita.model.User;
import in.revnita.repository.OrderRepository;
import in.revnita.repository.PrintingProductRepository;
import in.revnita.security.CustomUserDetails;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderRepository orderRepository;
    private final PrintingProductRepository productRepository;

    public OrderController(OrderRepository orderRepository, PrintingProductRepository productRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
    }

    @PostMapping
    public Order placeOrder(@RequestBody OrderRequest request, Authentication authentication) {
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        User customer = userDetails.getUser();

        PrintingProduct product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + request.getProductId()));

        if (request.getQuantity() == null || request.getQuantity() <= 0) {
            throw new BadRequestException("Quantity must be at least 1");
        }

        Double totalPrice = product.getPricePerUnit() * request.getQuantity();

        Order order = Order.builder()
                .customer(customer)
                .product(product)
                .quantity(request.getQuantity())
                .totalPrice(totalPrice)
                .status(OrderStatus.PENDING)
                .deliveryAddress(request.getDeliveryAddress())
                .designFileUrl(request.getDesignFileUrl())
                .build();

        return orderRepository.save(order);
    }

    @GetMapping
    public List<Order> getMyOrders(Authentication authentication) {
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        User customer = userDetails.getUser();
        return orderRepository.findByCustomerId(customer.getId());
    }

    @GetMapping("/all")
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    @PutMapping("/all/{id}/status")
    public Order updateOrderStatus(@PathVariable Long id, @RequestParam OrderStatus status) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + id));

        order.setStatus(status);
        return orderRepository.save(order);
    }
}
