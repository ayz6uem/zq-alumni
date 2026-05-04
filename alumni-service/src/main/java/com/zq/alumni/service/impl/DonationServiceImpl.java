package com.zq.alumni.service.impl;

import cn.hutool.core.util.IdUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.zq.alumni.common.exception.BusinessException;
import com.zq.alumni.dao.mapper.AlumniDonationMapper;
import com.zq.alumni.dao.mapper.DonationCertificateMapper;
import com.zq.alumni.entity.AlumniDonation;
import com.zq.alumni.entity.DonationCertificate;
import com.zq.alumni.entity.dto.DonationCreateDTO;
import com.zq.alumni.entity.enums.DonationStatus;
import com.zq.alumni.service.DonationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class DonationServiceImpl implements DonationService {

    private final AlumniDonationMapper donationMapper;
    private final DonationCertificateMapper certificateMapper;

    @Override
    @Transactional
    public AlumniDonation createDonation(DonationCreateDTO dto, Long alumniId) {
        AlumniDonation donation = new AlumniDonation();
        BeanUtils.copyProperties(dto, donation);
        donation.setAlumniId(alumniId);
        donation.setStatus(DonationStatus.PENDING);
        donationMapper.insert(donation);

        log.info("捐赠创建成功: donationId={}, alumniId={}, amount={}", 
                donation.getId(), alumniId, dto.getAmount());
        return donation;
    }

    @Override
    @Transactional
    public DonationCertificate confirmDonation(Long donationId) {
        AlumniDonation donation = donationMapper.selectById(donationId);
        if (donation == null) {
            throw new BusinessException("捐赠记录不存在");
        }

        if (donation.getStatus() == DonationStatus.CONFIRMED) {
            throw new BusinessException("捐赠已确认");
        }

        donation.setStatus(DonationStatus.CONFIRMED);
        donation.setDonatedAt(LocalDateTime.now());
        donationMapper.updateById(donation);

        DonationCertificate certificate = new DonationCertificate();
        certificate.setDonationId(donationId);
        certificate.setAlumniId(donation.getAlumniId());
        certificate.setCertificateNo(generateCertificateNo());
        certificate.setProjectName(donation.getProjectName());
        certificate.setAmount(donation.getAmount());
        certificate.setIssuedAt(LocalDateTime.now());
        certificateMapper.insert(certificate);

        log.info("捐赠确认成功: donationId={}, certificateNo={}", donationId, certificate.getCertificateNo());
        return certificate;
    }

    @Override
    public List<AlumniDonation> getMyDonations(Long alumniId) {
        return donationMapper.selectByAlumniId(alumniId);
    }

    @Override
    public List<AlumniDonation> getDonationLeaderboard(Integer year, Integer limit) {
        if (limit == null || limit <= 0) {
            limit = 10;
        }
        return donationMapper.selectDonationLeaderboard(year, limit);
    }

    @Override
    public BigDecimal getTotalDonations() {
        return donationMapper.sumTotalDonations();
    }

    @Override
    public BigDecimal getYearlyDonations(Integer year) {
        return donationMapper.sumYearlyDonations(year);
    }

    @Override
    public DonationCertificate getCertificateById(Long certificateId) {
        return certificateMapper.selectById(certificateId);
    }

    @Override
    public List<DonationCertificate> getMyCertificates(Long alumniId) {
        return certificateMapper.selectList(
                new LambdaQueryWrapper<DonationCertificate>()
                        .eq(DonationCertificate::getAlumniId, alumniId)
                        .orderByDesc(DonationCertificate::getIssuedAt)
        );
    }

    private String generateCertificateNo() {
        return "DC" + IdUtil.getSnowflakeNextIdStr();
    }
}
