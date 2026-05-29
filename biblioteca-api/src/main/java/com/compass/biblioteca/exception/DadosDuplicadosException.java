package com.compass.biblioteca.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.CONFLICT)
public class DadosDuplicadosException extends RuntimeException {
    public DadosDuplicadosException(String message) {
        super(message);
    }
}