# On-Wear (서비스 소개)
&nbsp;사진 한 장만으로 원하는 옷을 착용해볼 수 있고 개인화된 추천 시스템으로 맞춤형 코디 경험을 제공합니다.

&nbsp;Stable Diffusion 모델로 시착을 제공하고 유사도 기반 검색 시스템을 통해 맞춤형 아이템을 추천합니다.

<img src="submit-src/image.png" alt="이석재" width="400px"/>


## 기획 배경
옷을 구매하는 주요 경로인 온라인에서는 소비자들이 입어보지 못해 아쉬워했던 경험이 이어져 왔습니다. 이때 실제로 입어보지 못해서 핏과 텍스처에 대한 불확실성을 경험하게 됩니다. 이런 이유로 전체 의류 구매 중 약 4분의 1(24.4%)이 반품으로 이어지고 있으며, 그 이유의 절반 이상인 50% 이상이 핏과 실루엣 불일치에 기인합니다. 여기에 색상 차이(16%), 원단의 광택, 투명도, 두께와 같은 외관적 요소(10% 이상)도 주요 불만 요소로 작용합니다. 결국 소비자는 사진 속에서 보이는 옷을 통해 상상하게 되면서 발생하는 괴리의 경험을 반복합니다.
가상 시착은 이러한 경험의 공백을 메워줍니다. 사용자는 사진이나 아바타를 통해 옷이 실제 체형에서 어떻게 보일지 확인하면서 색감이나 광택이 환경에 따라 어떻게 달라지는지도 미리 살펴볼 수 있습니다. 이러한 효용감은 "내게 어울리는지", "기대한 느낌이 맞는지" 확인하게 되면서, 높은 구매결정률로 이어지게 됩니다.

## 주요기능
### 옷 입어보기 (가상 시착)
업로드한 사진과 선택한 상품을 합성하여 실제 착용한 듯한 이미지를 제공합니다. Stable Diffusion 모델을 통해 실제로 입었을 때를 보다 현실적으로 상상할 수 있습니다. 미회원은 2회까지 가능하고 가입하게 되면 추가 이용이 가능하도록 하여 니즈에 의한 가입을 유도합니다.

### 상품 추천 (유사도 검색 기반 맞춤형 추천)
사용자의 검색기록을 활용하여 관심항목과 유사한 아이템을 추천하여 맞춤형 서비스를 제공합니다. 회원의 경우 더 많은 데이터가 누적되어 개인화의 품질이 향상될 예정입니다.

<img src="submit-src/RecommPage.png" alt="이석재" width="400px"/>

### 피팅룸 (나만의 옷장)
사용자는 입어보고 싶었던 옷과 시착했던 옷들을 담아놓은 피팅룸을 제공받습니다. 여러가지 옷들을 찾아보면서 서핑의 재미를 제공합니다.

<img src="submit-src/FittingRoom.png" alt="이석재" width="400px"/>

## 개발일정
### 1주차 (기획 및 컨벤션 수립)
- 목표: 주제 선정 및 협업 컨벤션 수립
- 주요 작업: 아이스 브레이킹, 아이디어 회의, 도메인 리뷰, 기능 및 API 명세, GitLab 정책 수립
- 산출물: 노션 워크스페이스, 인프라 플로우 파이프라인, 피그마 목업, 1차 MVP 초안
### 2주차 (Lean start)
- 목표: 1차 MVP 스프린트
- 주요 작업: 프로젝트 초기 세팅 및 목표 기능 구현, 기술 및 협업사이클 PoC, 회고 및 2차 MVP 디벨롭 회의, ENV 파일 관리
- 산출물: 1차 MVP 서비스 및 2차 MVP 기획안
### 3주차 (기능 고도화)
- 목표: 2차 MVP 스프린트
- 주요 작업: 기능 고도화, SD 생성 속도 개선, 페이지 접근성 개선, 추천 알고리즘 고도화, 생성형 모델 다각화, 회고 및 3차 MVP 안정화 회의
- 산출물: 2차 MVP 서비스 및 3차 MVP 기획안
### 4주차 (서비스 안정화)
- 목표: 3차 MVP 스프린트
- 주요 작업: 보조기능 구현(회원정보 수정), UI 개선, 생성형 서비스 개선
- 산출물: 3차 MVP 서비스 
## 기술스택
### 기술스택

#### BackEnd
![Java](https://img.shields.io/badge/java-%23ED8B00.svg?style=for-the-badge&logo=openjdk&logoColor=white)
![SpringBoot](https://img.shields.io/badge/springboot-6DB33F.svg?style=for-the-badge&logo=springboot&logoColor=white)
![Spring Security](https://img.shields.io/badge/spring%20security-6DB33F.svg?style=for-the-badge&logo=springsecurity&logoColor=white)
![JPA](https://img.shields.io/badge/JPA-59666C.svg?style=for-the-badge&logo=hibernate&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000.svg?style=for-the-badge&logo=jsonwebtokens&logoColor=white)

#### FrontEnd
![React](https://img.shields.io/badge/react-%2361DAFB.svg?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/typescript-%233178C6.svg?style=for-the-badge&logo=typescript&logoColor=white)
![Axios](https://img.shields.io/badge/axios-5A29E4.svg?style=for-the-badge&logo=axios&logoColor=white)
![Emotion](https://img.shields.io/badge/emotion-DB7093.svg?style=for-the-badge&logo=styled-components&logoColor=white)
![zustand](https://img.shields.io/badge/zustand-000000.svg?style=for-the-badge&logoColor=white)

#### Infra
![Jenkins](https://img.shields.io/badge/jenkins-D24939.svg?style=for-the-badge&logo=jenkins&logoColor=white)
![AWS EC2](https://img.shields.io/badge/AWS%20EC2-FF9900.svg?style=for-the-badge&logo=amazonec2&logoColor=white)
![Runpod](https://img.shields.io/badge/runpod-000000.svg?style=for-the-badge&logoColor=white)
![GitLab](https://img.shields.io/badge/gitlab-FC6D26.svg?style=for-the-badge&logo=gitlab&logoColor=white)

#### Data & ML
![Python](https://img.shields.io/badge/python-3776AB.svg?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/fastapi-009688.svg?style=for-the-badge&logo=fastapi&logoColor=white)
![Mediapipe](https://img.shields.io/badge/mediapipe-FF6F00.svg?style=for-the-badge&logoColor=white)
![OpenCV](https://img.shields.io/badge/opencv-5C3EE8.svg?style=for-the-badge&logo=opencv&logoColor=white)

#### Database & Storage
![Neo4j](https://img.shields.io/badge/neo4j-008CC1.svg?style=for-the-badge&logo=neo4j&logoColor=white)
![MySQL](https://img.shields.io/badge/mysql-4479A1.svg?style=for-the-badge&logo=mysql&logoColor=white)
![Redis](https://img.shields.io/badge/redis-DC382D.svg?style=for-the-badge&logo=redis&logoColor=white)
![MongoDB](https://img.shields.io/badge/mongodb-47A248.svg?style=for-the-badge&logo=mongodb&logoColor=white)

## 역할분배
<head>
<style>
.team-table {
    width: 100%;
    border-collapse: collapse;
    margin: 20px 0;
}
.team-table td {
    width: 33%;
    text-align: center;
    vertical-align: top;
    padding: 20px;
}
.team-table img {
    border-radius: 50%;
    width: 140px;
    height: 140px;
    object-fit: cover;
    box-shadow: 0 4px 10px rgba(0,0,0,0.15);
}
.team-table a {
    text-decoration: none;
    color: inherit;
    font-weight: bold;
    display: inline-block;
    margin-top: 10px;
    font-size: 16px;
}
.team-table small {
    display: block;
    font-size: 14px;
    color: #555;
    margin-top: 5px;
}
</style>
</head>

<table class="team-table">
    <tr>
        <td> 
            <a href="https://github.com/01seok">
                <img src="submit-src/image-1.png" alt="이석재"/> <br>
                🏋️‍♀️ 이석재 <small>(Team Leader, Backend)</small>
            </a>
        </td>
        <td> 
            <a href="https://github.com/gyudol">
                <img src="submit-src/image-2.png" alt="이재훈"/> <br>
                🍖 이재훈 <small>(AI, Infra)</small>
            </a>
        </td>
        <td> 
            <a href="https://github.com/0w0n2">
                <img src="submit-src/image-3.png" alt="임성룡"/> <br>
                👻 임성룡 <small>(AI, Backend)</small>
            </a>
        </td>
    </tr>
</table>

<table class="team-table">
    <tr>
        <td> 
            <a href="https://github.com/OPENARMS1027">
                <img src="submit-src/image-4.png" alt="이진모"/> <br>
                🍥 이진모 <small>(Frontend Leader, Backend)</small>
            </a>
        </td>
        <td> 
            <a href="https://github.com/soomkim00">
                <img src="submit-src/image-5.png" alt="백종석"/> <br>
                🐶 백종석 <small>(Frontend)</small>
            </a>
        </td>
        <td> 
            <a href="https://github.com/??">
                <img src="submit-src/image-6.png" alt="권주회"/> <br>
                🎨 권주회 <small>(Frontend)</small>
            </a>
        </td>
    </tr>
</table>

