package com.zq.alumni.dao.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.zq.alumni.entity.ActivityRegistration;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface ActivityRegistrationMapper extends BaseMapper<ActivityRegistration> {

    ActivityRegistration selectByActivityIdAndAlumniId(@Param("activityId") Long activityId, @Param("alumniId") Long alumniId);

    List<ActivityRegistration> selectByActivityId(@Param("activityId") Long activityId);

    List<ActivityRegistration> selectByAlumniId(@Param("alumniId") Long alumniId);
}
