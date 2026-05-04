package com.zq.alumni.dao.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.zq.alumni.entity.AlumniProfile;
import com.zq.alumni.entity.dto.AlumniQueryDTO;
import com.zq.alumni.entity.dto.AlumniSimpleVO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface AlumniProfileMapper extends BaseMapper<AlumniProfile> {

    Page<AlumniSimpleVO> selectAlumniPage(Page<AlumniSimpleVO> page, @Param("query") AlumniQueryDTO query);

    List<AlumniProfile> selectByStudentIdAndGraduationYear(@Param("studentId") String studentId, @Param("graduationYear") Integer graduationYear);

    List<AlumniProfile> selectByGraduationYear(@Param("graduationYear") Integer graduationYear);

    List<AlumniProfile> selectByCollegeAndMajor(@Param("college") String college, @Param("major") String major);

    List<AlumniProfile> selectAllForExport(@Param("query") AlumniQueryDTO query);
}
