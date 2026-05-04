package com.zq.alumni.service;

import com.zq.alumni.entity.AlumniDonation;
import com.zq.alumni.entity.DonationCertificate;
import com.zq.alumni.entity.dto.DonationCreateDTO;

import java.math.BigDecimal;
import java.util.List;

public interface DonationService {

    AlumniDonation createDonation(DonationCreateDTO dto, Long alumniId);

    DonationCertificate confirmDonation(Long donationId);

    List<AlumniDonation> getMyDonations(Long alumniId);

    List<AlumniDonation> getDonationLeaderboard(Integer year, Integer limit);

    BigDecimal getTotalDonations();

    BigDecimal getYearlyDonations(Integer year);

    DonationCertificate getCertificateById(Long certificateId);

    List<DonationCertificate> getMyCertificates(Long alumniId);
}
