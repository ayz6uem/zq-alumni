package com.zq.alumni.service;

import com.zq.alumni.entity.dto.*;
import com.zq.alumni.common.result.PageResult;
import com.zq.alumni.entity.enums.AlumniStatus;

public interface AlumniService {

    Long register(AlumniRegisterDTO dto);

    void updateProfile(Long userId, AlumniUpdateDTO dto);

    AlumniDetailVO getMyProfile(Long userId);

    AlumniDetailVO getAlumniDetail(Long id, Long currentUserId);

    PageResult<AlumniSimpleVO> searchAlumni(AlumniQueryDTO query, Long currentUserId);

    void reviewAlumni(Long id, AlumniStatus status, String comment);

    boolean checkDuplicateRegistration(String studentId, Integer graduationYear);

    PageResult<AlumniSimpleVO> getSameGraduationYear(Long graduationYear, Integer page, Integer size);

    PageResult<AlumniSimpleVO> getSameCollegeMajor(String college, String major, Integer page, Integer size);
}
