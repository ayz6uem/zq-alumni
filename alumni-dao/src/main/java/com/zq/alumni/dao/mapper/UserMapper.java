package com.zq.alumni.dao.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.zq.alumni.entity.User;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface UserMapper extends BaseMapper<User> {

    User selectByUsername(@Param("username") String username);

    User selectByEmail(@Param("email") String email);
}
