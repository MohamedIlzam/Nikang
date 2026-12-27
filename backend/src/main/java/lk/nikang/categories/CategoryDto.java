package lk.nikang.categories;

public record CategoryDto(String id, String icon, boolean featured) {

    public static CategoryDto from(CategoryEntity entity) {
        return new CategoryDto(entity.getCode(), entity.getIcon(), entity.isFeatured());
    }
}
