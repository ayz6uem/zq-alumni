package com.zq.alumni.service;

import com.zq.alumni.entity.dto.LoginDTO;

public interface AuthService {

    String login(LoginDTO dto);

    Long getCurrentUserId();

    String getCurrentUserRole();

    boolean isAdmin();
}
