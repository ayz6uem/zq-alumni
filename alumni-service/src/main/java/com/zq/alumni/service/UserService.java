package com.zq.alumni.service;

import com.zq.alumni.entity.User;
import org.springframework.security.core.userdetails.UserDetailsService;

public interface UserService extends UserDetailsService {

    User createUser(String username, String password, String email, String role);

    User findByUsername(String username);

    User findById(Long id);

    void updatePassword(Long userId, String oldPassword, String newPassword);

    boolean existsByUsername(String username);

    boolean existsByEmail(String email);
}
