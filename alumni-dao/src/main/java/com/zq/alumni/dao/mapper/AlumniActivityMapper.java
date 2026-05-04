package com.zq.alumni.dao.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.zq.alumni.entity.AlumniActivity;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface AlumniActivityMapper extends BaseMapper<AlumniActivity> {

    @Update("UPDATE alumni_activity SET current_participants = current_participants + 1 WHERE id = #{id} AND current_participants < max_participants AND deleted = 0")
    int incrementParticipants(@Param("id") Long id);

    @Update("UPDATE alumni_activity SET current_participants = current_participants - 1 WHERE id = #{id} AND current_participants > 0 AND deleted = 0")
    int decrementParticipants(@Param("id") Long id);
}
