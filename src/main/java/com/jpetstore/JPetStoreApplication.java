package com.jpetstore;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Entry point for the JPetStore Spring Boot application.
 *
 * @SpringBootApplication is a convenience annotation that combines:
 *   - @Configuration      : marks this class as a source of bean definitions
 *   - @EnableAutoConfiguration : tells Spring Boot to auto-configure the app
 *                            based on the dependencies on the classpath (e.g. sets up
 *                            an embedded Tomcat server and DataSource automatically)
 *   - @ComponentScan      : tells Spring to scan the com.jpetstore package (and
 *                            sub-packages) for components (@Controller, @Service,
 *                            @Repository, etc.)
 */
@SpringBootApplication
public class JPetStoreApplication {

    public static void main(String[] args) {
        SpringApplication.run(JPetStoreApplication.class, args);
    }

}
