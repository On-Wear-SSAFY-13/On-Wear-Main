package com.busantong.onwear.global.redis.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.serializer.GenericJackson2JsonRedisSerializer;
import org.springframework.data.redis.serializer.StringRedisSerializer;

@Configuration
public class RedisConfig {

	@Bean
	public RedisTemplate<String, Object> redisTemplate(RedisConnectionFactory connectionFactory) {
		RedisTemplate<String, Object> template = new RedisTemplate<>();
		template.setConnectionFactory(connectionFactory);

		// redis key는 String 타입이므로
		template.setKeySerializer(new StringRedisSerializer());
		// Value는 Json 형태로 직렬화하여 다양한 타입을 지원
		template.setValueSerializer(new GenericJackson2JsonRedisSerializer());

		// Hash의 Key와 Value도 위와 같게 설정 (hash 쓰게될 수 있으므로)
		template.setHashKeySerializer(new StringRedisSerializer());
		template.setHashValueSerializer(new GenericJackson2JsonRedisSerializer());

		return template;
	}
}
