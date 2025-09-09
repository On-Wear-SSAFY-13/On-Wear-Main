package com.busantong.onwear;

import io.awspring.cloud.autoconfigure.s3.S3AutoConfiguration;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration;

// todo: MySQL, S3 연동될 때까지 자동 설정 꺼둠
@SpringBootApplication(exclude = {
	DataSourceAutoConfiguration.class,
	S3AutoConfiguration.class,
})
public class OnwearApplication {

	public static void main(String[] args) {
		SpringApplication.run(OnwearApplication.class, args);
	}

}
