package com.compass.biblioteca.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.BAD_REQUEST)
public class EmprestimoInvalidoException extends RuntimeException {
    public EmprestimoInvalidoException(String message) {
        super(message);
    }
}