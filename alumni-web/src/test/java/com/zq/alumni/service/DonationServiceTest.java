package com.zq.alumni.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.zq.alumni.common.exception.BusinessException;
import com.zq.alumni.dao.mapper.AlumniDonationMapper;
import com.zq.alumni.dao.mapper.DonationCertificateMapper;
import com.zq.alumni.entity.AlumniDonation;
import com.zq.alumni.entity.DonationCertificate;
import com.zq.alumni.entity.dto.DonationCreateDTO;
import com.zq.alumni.entity.enums.DonationPurpose;
import com.zq.alumni.entity.enums.DonationStatus;
import com.zq.alumni.service.impl.DonationServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("捐赠服务测试")
class DonationServiceTest {

    @Mock
    private AlumniDonationMapper donationMapper;

    @Mock
    private DonationCertificateMapper certificateMapper;

    @InjectMocks
    private DonationServiceImpl donationService;

    private DonationCreateDTO createDTO;
    private AlumniDonation pendingDonation;

    @BeforeEach
    void setUp() {
        createDTO = new DonationCreateDTO();
        createDTO.setProjectName("校友奖学金");
        createDTO.setAmount(new BigDecimal("10000.00"));
        createDTO.setPurpose(DonationPurpose.SCHOLARSHIP);
        createDTO.setPaymentMethod("支付宝");

        pendingDonation = new AlumniDonation();
        pendingDonation.setId(1L);
        pendingDonation.setAlumniId(100L);
        pendingDonation.setProjectName("校友奖学金");
        pendingDonation.setAmount(new BigDecimal("10000.00"));
        pendingDonation.setStatus(DonationStatus.PENDING);
    }

    @Test
    @DisplayName("测试创建捐赠成功")
    void testCreateDonation_Success() {
        when(donationMapper.insert(any(AlumniDonation.class))).thenAnswer(invocation -> {
            AlumniDonation donation = invocation.getArgument(0);
            donation.setId(1L);
            return 1;
        });

        AlumniDonation result = donationService.createDonation(createDTO, 100L);

        assertNotNull(result);
        assertEquals("校友奖学金", result.getProjectName());
        assertEquals(new BigDecimal("10000.00"), result.getAmount());
        assertEquals(DonationStatus.PENDING, result.getStatus());
        verify(donationMapper, times(1)).insert(any(AlumniDonation.class));
    }

    @Test
    @DisplayName("测试确认捐赠成功并生成证书")
    void testConfirmDonation_Success() {
        when(donationMapper.selectById(1L)).thenReturn(pendingDonation);
        when(donationMapper.updateById(any(AlumniDonation.class))).thenReturn(1);
        when(certificateMapper.insert(any(DonationCertificate.class))).thenAnswer(invocation -> {
            DonationCertificate cert = invocation.getArgument(0);
            cert.setId(1L);
            return 1;
        });

        DonationCertificate certificate = donationService.confirmDonation(1L);

        assertNotNull(certificate);
        assertEquals(DonationStatus.CONFIRMED, pendingDonation.getStatus());
        assertNotNull(pendingDonation.getDonatedAt());
        verify(donationMapper, times(1)).updateById(any(AlumniDonation.class));
        verify(certificateMapper, times(1)).insert(any(DonationCertificate.class));
    }

    @Test
    @DisplayName("测试确认不存在的捐赠")
    void testConfirmDonation_NotFound() {
        when(donationMapper.selectById(999L)).thenReturn(null);

        BusinessException exception = assertThrows(BusinessException.class, () -> {
            donationService.confirmDonation(999L);
        });

        assertEquals("捐赠记录不存在", exception.getMessage());
    }

    @Test
    @DisplayName("测试重复确认捐赠")
    void testConfirmDonation_AlreadyConfirmed() {
        AlumniDonation confirmedDonation = new AlumniDonation();
        confirmedDonation.setId(1L);
        confirmedDonation.setStatus(DonationStatus.CONFIRMED);

        when(donationMapper.selectById(1L)).thenReturn(confirmedDonation);

        BusinessException exception = assertThrows(BusinessException.class, () -> {
            donationService.confirmDonation(1L);
        });

        assertEquals("捐赠已确认", exception.getMessage());
    }

    @Test
    @DisplayName("测试获取我的捐赠记录")
    void testGetMyDonations() {
        List<AlumniDonation> donations = Arrays.asList(
                createDonation(1L, 100L, "校友奖学金", new BigDecimal("10000.00")),
                createDonation(2L, 100L, "教学楼建设", new BigDecimal("50000.00"))
        );

        when(donationMapper.selectByAlumniId(100L)).thenReturn(donations);

        List<AlumniDonation> result = donationService.getMyDonations(100L);

        assertNotNull(result);
        assertEquals(2, result.size());
        assertEquals("校友奖学金", result.get(0).getProjectName());
    }

    @Test
    @DisplayName("测试获取捐赠排行榜")
    void testGetDonationLeaderboard() {
        List<AlumniDonation> leaderboard = Arrays.asList(
                createDonation(1L, 100L, "校友奖学金", new BigDecimal("100000.00")),
                createDonation(2L, 101L, "教学楼建设", new BigDecimal("50000.00"))
        );

        when(donationMapper.selectDonationLeaderboard(2024, 10)).thenReturn(leaderboard);

        List<AlumniDonation> result = donationService.getDonationLeaderboard(2024, 10);

        assertNotNull(result);
        assertEquals(2, result.size());
        assertEquals(new BigDecimal("100000.00"), result.get(0).getAmount());
    }

    @Test
    @DisplayName("测试获取总捐赠金额")
    void testGetTotalDonations() {
        when(donationMapper.sumTotalDonations()).thenReturn(new BigDecimal("150000.00"));

        BigDecimal result = donationService.getTotalDonations();

        assertEquals(new BigDecimal("150000.00"), result);
    }

    @Test
    @DisplayName("测试获取年度捐赠金额")
    void testGetYearlyDonations() {
        when(donationMapper.sumYearlyDonations(2024)).thenReturn(new BigDecimal("100000.00"));

        BigDecimal result = donationService.getYearlyDonations(2024);

        assertEquals(new BigDecimal("100000.00"), result);
    }

    @Test
    @DisplayName("测试获取我的捐赠证书")
    void testGetMyCertificates() {
        List<DonationCertificate> certificates = Arrays.asList(
                createCertificate(1L, 1L, 100L, "校友奖学金", new BigDecimal("10000.00")),
                createCertificate(2L, 2L, 100L, "教学楼建设", new BigDecimal("50000.00"))
        );

        when(certificateMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(certificates);

        List<DonationCertificate> result = donationService.getMyCertificates(100L);

        assertNotNull(result);
        assertEquals(2, result.size());
    }

    private AlumniDonation createDonation(Long id, Long alumniId, String projectName, BigDecimal amount) {
        AlumniDonation donation = new AlumniDonation();
        donation.setId(id);
        donation.setAlumniId(alumniId);
        donation.setProjectName(projectName);
        donation.setAmount(amount);
        donation.setStatus(DonationStatus.CONFIRMED);
        donation.setDonatedAt(LocalDateTime.now());
        return donation;
    }

    private DonationCertificate createCertificate(Long id, Long donationId, Long alumniId, 
                                                   String projectName, BigDecimal amount) {
        DonationCertificate cert = new DonationCertificate();
        cert.setId(id);
        cert.setDonationId(donationId);
        cert.setAlumniId(alumniId);
        cert.setCertificateNo("DC" + System.currentTimeMillis());
        cert.setProjectName(projectName);
        cert.setAmount(amount);
        cert.setIssuedAt(LocalDateTime.now());
        return cert;
    }
}
