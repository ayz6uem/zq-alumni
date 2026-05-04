package com.zq.alumni.dao.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.zq.alumni.entity.AlumniDonation;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.math.BigDecimal;
import java.util.List;

@Mapper
public interface AlumniDonationMapper extends BaseMapper<AlumniDonation> {

    List<AlumniDonation> selectByAlumniId(@Param("alumniId") Long alumniId);

    List<AlumniDonation> selectDonationLeaderboard(@Param("year") Integer year, @Param("limit") Integer limit);

    BigDecimal sumTotalDonations();

    BigDecimal sumYearlyDonations(@Param("year") Integer year);
}
