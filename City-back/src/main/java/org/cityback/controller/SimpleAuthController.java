package org.cityback.controller;

import org.cityback.dto.LoginRequest;
import org.cityback.dto.UserDTO;
import org.cityback.service.SimpleUserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:3000")
public class SimpleAuthController {

    @Autowired
    private SimpleUserService simpleUserService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        System.out.println(">>> username = " + loginRequest.getUsername());
        System.out.println(">>> password = " + loginRequest.getPassword());
        try {
            UserDTO userDTO = simpleUserService.simpleLogin(loginRequest.getUsername(), loginRequest.getPassword());
            return ResponseEntity.ok(userDTO);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());

        }

    }
}
