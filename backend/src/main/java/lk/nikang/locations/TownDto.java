package lk.nikang.locations;

public record TownDto(String code, String name, String district, double latitude, double longitude) {

    public static TownDto from(TownEntity entity) {
        return new TownDto(
            entity.getCode(),
            entity.getName(),
            entity.getDistrict(),
            entity.getLocation().getY(),
            entity.getLocation().getX()
        );
    }
}
