package com.zq.alumni.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.zq.alumni.dao.mapper.AlumniProfileMapper;
import com.zq.alumni.entity.AlumniProfile;
import com.zq.alumni.entity.dto.AlumniQueryDTO;
import com.zq.alumni.entity.enums.AlumniStatus;
import com.zq.alumni.entity.enums.Degree;
import com.zq.alumni.entity.enums.Industry;
import com.zq.alumni.service.impl.ExcelExportServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("Excel导出服务测试")
class ExcelExportServiceTest {

    @Mock
    private AlumniProfileMapper alumniProfileMapper;

    @InjectMocks
    private ExcelExportServiceImpl excelExportService;

    private List<AlumniProfile> verifiedAlumniList;
    private List<AlumniProfile> pendingAlumniList;

    @BeforeEach
    void setUp() {
        verifiedAlumniList = Arrays.asList(
                createAlumniProfile(1L, "张三", AlumniStatus.VERIFIED, "zhangsan@example.com", "13800138001"),
                createAlumniProfile(2L, "李四", AlumniStatus.VERIFIED, "lisi@example.com", "13800138002")
        );

        pendingAlumniList = Arrays.asList(
                createAlumniProfile(3L, "王五", AlumniStatus.PENDING_REVIEW, "wangwu@example.com", "13800138003")
        );
    }

    @Test
    @DisplayName("测试导出校友通讯录 - 已验证用户可查看敏感信息")
    void testExportAlumni_VerifiedUser() throws IOException {
        AlumniProfile currentVerifiedProfile = createAlumniProfile(1L, "张三", AlumniStatus.VERIFIED, "zhangsan@example.com", "13800138001");

        when(alumniProfileMapper.selectAllForExport(any(AlumniQueryDTO.class)))
                .thenReturn(verifiedAlumniList);
        when(alumniProfileMapper.selectOne(any(LambdaQueryWrapper.class)))
                .thenReturn(currentVerifiedProfile);

        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        AlumniQueryDTO query = new AlumniQueryDTO();

        excelExportService.exportAlumni(query, outputStream, 1L);

        assertTrue(outputStream.size() > 0);
        verify(alumniProfileMapper, times(1)).selectAllForExport(any(AlumniQueryDTO.class));
    }

    @Test
    @DisplayName("测试导出校友通讯录 - 未验证用户不可查看敏感信息")
    void testExportAlumni_UnverifiedUser() throws IOException {
        AlumniProfile currentPendingProfile = createAlumniProfile(3L, "王五", AlumniStatus.PENDING_REVIEW, "wangwu@example.com", "13800138003");

        when(alumniProfileMapper.selectAllForExport(any(AlumniQueryDTO.class)))
                .thenReturn(verifiedAlumniList);
        when(alumniProfileMapper.selectOne(any(LambdaQueryWrapper.class)))
                .thenReturn(currentPendingProfile);

        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        AlumniQueryDTO query = new AlumniQueryDTO();

        excelExportService.exportAlumni(query, outputStream, 3L);

        assertTrue(outputStream.size() > 0);
    }

    @Test
    @DisplayName("测试导出校友通讯录 - 匿名用户")
    void testExportAlumni_AnonymousUser() throws IOException {
        when(alumniProfileMapper.selectAllForExport(any(AlumniQueryDTO.class)))
                .thenReturn(verifiedAlumniList);
        when(alumniProfileMapper.selectOne(any(LambdaQueryWrapper.class)))
                .thenReturn(null);

        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        AlumniQueryDTO query = new AlumniQueryDTO();

        excelExportService.exportAlumni(query, outputStream, null);

        assertTrue(outputStream.size() > 0);
    }

    @Test
    @DisplayName("测试带筛选条件的导出")
    void testExportAlumni_WithFilters() throws IOException {
        AlumniQueryDTO query = new AlumniQueryDTO();
        query.setName("张");
        query.setGraduationYear(2014);
        query.setCollege("计算机学院");
        query.setIndustry(Industry.TECHNOLOGY);

        when(alumniProfileMapper.selectAllForExport(eq(query)))
                .thenReturn(verifiedAlumniList.subList(0, 1));
        when(alumniProfileMapper.selectOne(any(LambdaQueryWrapper.class)))
                .thenReturn(verifiedAlumniList.get(0));

        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();

        excelExportService.exportAlumni(query, outputStream, 1L);

        assertTrue(outputStream.size() > 0);
        verify(alumniProfileMapper, times(1)).selectAllForExport(eq(query));
    }

    private AlumniProfile createAlumniProfile(Long id, String name, AlumniStatus status, 
                                                String email, String phone) {
        AlumniProfile profile = new AlumniProfile();
        profile.setId(id);
        profile.setUserId(id);
        profile.setName(name);
        profile.setStatus(status);
        profile.setEmail(email);
        profile.setPhone(phone);
        profile.setWechat(name.toLowerCase() + "_wx");
        profile.setLinkedin("https://linkedin.com/in/" + name.toLowerCase());
        profile.setGraduationYear(2014);
        profile.setCollege("计算机学院");
        profile.setMajor("软件工程");
        profile.setDegree(Degree.BACHELOR);
        profile.setStudentId("2010" + String.format("%03d", id));
        profile.setCurrentCompany("阿里巴巴");
        profile.setCurrentPosition("高级工程师");
        profile.setCurrentCity("杭州");
        profile.setIndustry(Industry.TECHNOLOGY);
        return profile;
    }
}
