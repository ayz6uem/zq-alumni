package com.zq.alumni.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.zq.alumni.common.exception.BusinessException;
import com.zq.alumni.dao.mapper.*;
import com.zq.alumni.entity.AlumniProfile;
import com.zq.alumni.entity.User;
import com.zq.alumni.entity.dto.AlumniRegisterDTO;
import com.zq.alumni.entity.enums.AlumniStatus;
import com.zq.alumni.entity.enums.Degree;
import com.zq.alumni.entity.enums.Industry;
import com.zq.alumni.service.impl.AlumniServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("校友服务测试")
class AlumniServiceTest {

    @Mock
    private AlumniProfileMapper alumniProfileMapper;

    @Mock
    private EducationHistoryMapper educationHistoryMapper;

    @Mock
    private CareerHistoryMapper careerHistoryMapper;

    @Mock
    private UserMapper userMapper;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private AlumniServiceImpl alumniService;

    private AlumniRegisterDTO registerDTO;

    @BeforeEach
    void setUp() {
        registerDTO = new AlumniRegisterDTO();
        registerDTO.setName("张三");
        registerDTO.setGender("男");
        registerDTO.setBirthday(LocalDate.of(1990, 1, 1));
        registerDTO.setEnrollmentYear(2010);
        registerDTO.setGraduationYear(2014);
        registerDTO.setCollege("计算机学院");
        registerDTO.setMajor("软件工程");
        registerDTO.setDegree(Degree.BACHELOR);
        registerDTO.setStudentId("2010001");
        registerDTO.setEmail("zhangsan@example.com");
        registerDTO.setPhone("13800138001");
        registerDTO.setWechat("zhangsan_wx");
        registerDTO.setCurrentCompany("阿里巴巴");
        registerDTO.setCurrentPosition("高级工程师");
        registerDTO.setCurrentCity("杭州");
        registerDTO.setIndustry(Industry.TECHNOLOGY);
        registerDTO.setUsername("zhangsan");
        registerDTO.setPassword("123456");
        registerDTO.setEducationHistories(new ArrayList<>());
        registerDTO.setCareerHistories(new ArrayList<>());
    }

    @Test
    @DisplayName("测试校友注册成功")
    void testRegister_Success() {
        when(alumniProfileMapper.selectByStudentIdAndGraduationYear(anyString(), anyInt()))
                .thenReturn(Collections.emptyList());
        when(userMapper.selectByUsername(anyString())).thenReturn(null);
        when(passwordEncoder.encode(anyString())).thenReturn("$2a$10$encodedPassword");
        when(userMapper.insert(any(User.class))).thenAnswer(invocation -> {
            User user = invocation.getArgument(0);
            user.setId(1L);
            return 1;
        });
        when(alumniProfileMapper.insert(any(AlumniProfile.class))).thenAnswer(invocation -> {
            AlumniProfile profile = invocation.getArgument(0);
            profile.setId(1L);
            return 1;
        });

        Long alumniId = alumniService.register(registerDTO);

        assertNotNull(alumniId);
        verify(userMapper, times(1)).insert(any(User.class));
        verify(alumniProfileMapper, times(1)).insert(any(AlumniProfile.class));
    }

    @Test
    @DisplayName("测试重复注册拦截")
    void testRegister_DuplicateRegistration() {
        AlumniProfile existingProfile = new AlumniProfile();
        existingProfile.setId(1L);
        existingProfile.setStudentId("2010001");
        existingProfile.setGraduationYear(2014);

        when(alumniProfileMapper.selectByStudentIdAndGraduationYear("2010001", 2014))
                .thenReturn(Collections.singletonList(existingProfile));

        BusinessException exception = assertThrows(BusinessException.class, () -> {
            alumniService.register(registerDTO);
        });

        assertEquals("该学号和毕业年份已存在校友记录", exception.getMessage());
        verify(userMapper, never()).insert(any(User.class));
    }

    @Test
    @DisplayName("测试用户名已存在")
    void testRegister_UsernameExists() {
        when(alumniProfileMapper.selectByStudentIdAndGraduationYear(anyString(), anyInt()))
                .thenReturn(Collections.emptyList());
        when(userMapper.selectByUsername("zhangsan")).thenReturn(new User());

        BusinessException exception = assertThrows(BusinessException.class, () -> {
            alumniService.register(registerDTO);
        });

        assertEquals("用户名已存在", exception.getMessage());
    }

    @Test
    @DisplayName("测试检查重复注册")
    void testCheckDuplicateRegistration() {
        when(alumniProfileMapper.selectByStudentIdAndGraduationYear("2010001", 2014))
                .thenReturn(Collections.singletonList(new AlumniProfile()));
        when(alumniProfileMapper.selectByStudentIdAndGraduationYear("2010002", 2014))
                .thenReturn(Collections.emptyList());

        assertTrue(alumniService.checkDuplicateRegistration("2010001", 2014));
        assertFalse(alumniService.checkDuplicateRegistration("2010002", 2014));
    }

    @Test
    @DisplayName("测试审核校友")
    void testReviewAlumni() {
        AlumniProfile profile = new AlumniProfile();
        profile.setId(1L);
        profile.setStatus(AlumniStatus.PENDING_REVIEW);

        when(alumniProfileMapper.selectById(1L)).thenReturn(profile);
        when(alumniProfileMapper.updateById(any(AlumniProfile.class))).thenReturn(1);

        alumniService.reviewAlumni(1L, AlumniStatus.VERIFIED, "审核通过");

        verify(alumniProfileMapper, times(1)).updateById(any(AlumniProfile.class));
        assertEquals(AlumniStatus.VERIFIED, profile.getStatus());
    }

    @Test
    @DisplayName("测试审核不存在的校友")
    void testReviewAlumni_NotFound() {
        when(alumniProfileMapper.selectById(999L)).thenReturn(null);

        BusinessException exception = assertThrows(BusinessException.class, () -> {
            alumniService.reviewAlumni(999L, AlumniStatus.VERIFIED, "审核通过");
        });

        assertEquals("校友不存在", exception.getMessage());
    }

    @Test
    @DisplayName("测试获取我的信息")
    void testGetMyProfile() {
        AlumniProfile profile = new AlumniProfile();
        profile.setId(1L);
        profile.setUserId(1L);
        profile.setName("张三");
        profile.setEmail("zhangsan@example.com");
        profile.setPhone("13800138001");
        profile.setStatus(AlumniStatus.VERIFIED);

        when(alumniProfileMapper.selectOne(any(LambdaQueryWrapper.class))).thenReturn(profile);
        when(educationHistoryMapper.selectByAlumniId(1L)).thenReturn(new ArrayList<>());
        when(careerHistoryMapper.selectByAlumniId(1L)).thenReturn(new ArrayList<>());

        var result = alumniService.getMyProfile(1L);

        assertNotNull(result);
        assertEquals("张三", result.getName());
        assertEquals("zhangsan@example.com", result.getEmail());
        assertEquals("13800138001", result.getPhone());
    }
}
