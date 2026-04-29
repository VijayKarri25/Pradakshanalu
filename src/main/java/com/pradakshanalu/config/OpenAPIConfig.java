package com.pradakshanalu.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import io.swagger.v3.oas.models.ExternalDocumentation;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;

@Configuration
public class OpenAPIConfig {
    
    @Bean
    public OpenAPI pradakshanaluOpenAPI() {
        return new OpenAPI()
            .info(new Info()
                .title("Pradakshanalu API")
                .description("API for managing Pradakshanalu sessions and devotional songs")
                .version("v1.0")
                .contact(new Contact()
                    .name("Your Name")
                    .email("your.email@example.com")))
            .externalDocs(new ExternalDocumentation()
                .description("Pradakshanalu Documentation")
                .url("https://your-docs-url.com"));
    }
}