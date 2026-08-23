package in.revnita.seeder;

import in.revnita.model.PrintingProduct;
import in.revnita.model.Role;
import in.revnita.model.User;
import in.revnita.repository.PrintingProductRepository;
import in.revnita.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PrintingProductRepository productRepository;
    private final PasswordEncoder passwordEncoder;

    public DatabaseSeeder(UserRepository userRepository, PrintingProductRepository productRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        // Seed Users if none exist
        if (userRepository.count() == 0) {
            User admin = User.builder()
                    .username("admin")
                    .email("admin@santkrupa.com")
                    .password(passwordEncoder.encode("admin123"))
                    .role(Role.ROLE_ADMIN)
                    .build();

            User customer = User.builder()
                    .username("customer")
                    .email("customer@gmail.com")
                    .password(passwordEncoder.encode("customer123"))
                    .role(Role.ROLE_CUSTOMER)
                    .build();

            userRepository.saveAll(List.of(admin, customer));
            System.out.println(">>> Database seeded: Admin (admin/admin123) & Customer (customer/customer123) created.");
        }

        // Seed Products if none exist
        if (productRepository.count() == 0) {
            PrintingProduct card = PrintingProduct.builder()
                    .name("Premium Business Card")
                    .description("High-quality, double-sided business cards with matte or glossy finish.")
                    .pricePerUnit(2.5) // Rs 2.50 per card
                    .category("Visiting Cards")
                    .imageUrl("https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=500&auto=format&fit=crop")
                    .build();

            PrintingProduct banner = PrintingProduct.builder()
                    .name("Vinyl Flex Banner")
                    .description("Weatherproof outdoor promotional flex banners. Perfect for shops and events.")
                    .pricePerUnit(150.0) // Rs 150 per banner / sq ft
                    .category("Banners")
                    .imageUrl("https://images.unsplash.com/photo-1541535650810-10d2b00cf45e?w=500&auto=format&fit=crop")
                    .build();

            PrintingProduct weddingCard = PrintingProduct.builder()
                    .name("Royal Wedding Invitation")
                    .description("Elegant wedding invitation cards with traditional designs, gold foil borders, and envelopes.")
                    .pricePerUnit(35.0) // Rs 35 per invitation card
                    .category("Wedding Cards")
                    .imageUrl("https://images.unsplash.com/photo-1607344645866-009c320c5ab8?w=500&auto=format&fit=crop")
                    .build();

            PrintingProduct pamphlet = PrintingProduct.builder()
                    .name("A4 Promotional Leaflet")
                    .description("Glossy A4 single-page leaflets/pamphlets for distribution and marketing.")
                    .pricePerUnit(4.0) // Rs 4 per pamphlet
                    .category("Pamphlets")
                    .imageUrl("https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=500&auto=format&fit=crop")
                    .build();

            productRepository.saveAll(List.of(card, banner, weddingCard, pamphlet));
            System.out.println(">>> Database seeded: Santkrupa printing products created.");
        }
    }
}
