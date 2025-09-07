package com.busantong.onwear;

import io.awspring.cloud.autoconfigure.s3.S3AutoConfiguration;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.EnableAutoConfiguration;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.data.mongo.MongoDataAutoConfiguration;
import org.springframework.boot.autoconfigure.data.redis.RedisAutoConfiguration;
import org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration;
import org.springframework.boot.autoconfigure.mongo.MongoAutoConfiguration;

// todo: DB 올라가고 나면 제거
@SpringBootApplication(exclude = {
		DataSourceAutoConfiguration.class,
		S3AutoConfiguration.class,
		MongoAutoConfiguration.class,
		MongoDataAutoConfiguration.class,
		RedisAutoConfiguration.class
})
public class OnwearApplication {

	public static void main(String[] args) {
		SpringApplication.run(OnwearApplication.class, args);
	}

}
