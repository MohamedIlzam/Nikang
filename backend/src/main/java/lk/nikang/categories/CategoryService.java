package lk.nikang.categories;

import java.util.Locale;
import lk.nikang.shared.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public String requireCategory(String code) {
        if (code == null || code.isBlank()) {
            throw new ResourceNotFoundException("CATEGORY_NOT_FOUND", "Category is required.");
        }
        String normalized = code.trim().toLowerCase(Locale.ROOT);
        if (!categoryRepository.existsById(normalized)) {
            throw new ResourceNotFoundException("CATEGORY_NOT_FOUND", "Unknown category: " + code);
        }
        return normalized;
    }
}
