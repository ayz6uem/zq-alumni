package com.zq.alumni.dao.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.zq.alumni.entity.EducationHistory;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface EducationHistoryMapper extends BaseMapper<EducationHistory> {

    List<EducationHistory> selectByAlumniId(@Param("alumniId") Long alumniId);

    int deleteByAlumniId(@Param("alumniId") Long alumniId);
}
