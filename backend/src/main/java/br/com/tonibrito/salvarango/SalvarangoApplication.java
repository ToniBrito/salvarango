package br.com.tonibrito.salvarango;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class SalvarangoApplication {

	public static void main(String[] args) {
		SpringApplication.run(SalvarangoApplication.class, args);
	}

}