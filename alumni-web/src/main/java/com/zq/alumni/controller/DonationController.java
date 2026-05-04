package com.zq.alumni.controller;

import com.zq.alumni.common.result.Result;
import com.zq.alumni.entity.AlumniDonation;
import com.zq.alumni.entity.DonationCertificate;
import com.zq.alumni.entity.dto.DonationCreateDTO;
import com.zq.alumni.service.AuthService;
import com.zq.alumni.service.DonationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@Tag(name = "捐赠管理", description = "捐赠相关接口")
@RestController
@RequestMapping("/api/donations")
@RequiredArgsConstructor
public class DonationController {

    private final DonationService donationService;
    private final AuthService authService;

    @Operation(summary = "发起捐赠")
    @PostMapping
    public Result<AlumniDonation> createDonation(@Valid @RequestBody DonationCreateDTO dto) {
        Long alumniId = authService.getCurrentUserId();
        AlumniDonation donation = donationService.createDonation(dto, alumniId);
        return Result.success(donation);
    }

    @Operation(summary = "确认捐赠（管理员）")
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/{id}/confirm")
    public Result<DonationCertificate> confirmDonation(@PathVariable Long id) {
        DonationCertificate certificate = donationService.confirmDonation(id);
        return Result.success(certificate);
    }

    @Operation(summary = "获取我的捐赠记录")
    @GetMapping("/mine")
    public Result<List<AlumniDonation>> getMyDonations() {
        Long alumniId = authService.getCurrentUserId();
        List<AlumniDonation> donations = donationService.getMyDonations(alumniId);
        return Result.success(donations);
    }

    @Operation(summary = "获取捐赠排行榜")
    @GetMapping("/leaderboard")
    public Result<List<AlumniDonation>> getDonationLeaderboard(
            @RequestParam(required = false) Integer year,
            @RequestParam(defaultValue = "10") Integer limit) {
        List<AlumniDonation> donations = donationService.getDonationLeaderboard(year, limit);
        return Result.success(donations);
    }

    @Operation(summary = "获取总捐赠金额")
    @GetMapping("/stats/total")
    public Result<BigDecimal> getTotalDonations() {
        BigDecimal total = donationService.getTotalDonations();
        return Result.success(total);
    }

    @Operation(summary = "获取年度捐赠金额")
    @GetMapping("/stats/yearly")
    public Result<BigDecimal> getYearlyDonations(@RequestParam Integer year) {
        BigDecimal total = donationService.getYearlyDonations(year);
        return Result.success(total);
    }

    @Operation(summary = "获取我的捐赠证书")
    @GetMapping("/certificates/mine")
    public Result<List<DonationCertificate>> getMyCertificates() {
        Long alumniId = authService.getCurrentUserId();
        List<DonationCertificate> certificates = donationService.getMyCertificates(alumniId);
        return Result.success(certificates);
    }

    @Operation(summary = "获取捐赠证书详情")
    @GetMapping("/certificates/{id}")
    public Result<DonationCertificate> getCertificateById(@PathVariable Long id) {
        DonationCertificate certificate = donationService.getCertificateById(id);
        return Result.success(certificate);
    }
}
