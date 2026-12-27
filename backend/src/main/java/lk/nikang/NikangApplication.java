package lk.nikang;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class NikangApplication {

    public static void main(String[] args) {
        SpringApplication.run(NikangApplication.class, args);
    }
}
