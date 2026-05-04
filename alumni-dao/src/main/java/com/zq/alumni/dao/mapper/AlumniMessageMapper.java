package com.zq.alumni.dao.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.zq.alumni.entity.AlumniMessage;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface AlumniMessageMapper extends BaseMapper<AlumniMessage> {

    List<AlumniMessage> selectBySenderId(@Param("senderId") Long senderId);

    List<AlumniMessage> selectByReceiverId(@Param("receiverId") Long receiverId);

    List<AlumniMessage> selectConversation(@Param("userId1") Long userId1, @Param("userId2") Long userId2);

    int countUnreadByReceiverId(@Param("receiverId") Long receiverId);
}
