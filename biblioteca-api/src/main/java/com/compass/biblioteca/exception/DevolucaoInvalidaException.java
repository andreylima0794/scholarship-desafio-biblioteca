package com.compass.biblioteca.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.BAD_REQUEST)
public class DevolucaoInvalidaException extends RuntimeException {
    public DevolucaoInvalidaException(String message) {
        super(message);
    }
}