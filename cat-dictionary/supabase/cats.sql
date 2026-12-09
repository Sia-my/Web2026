-- =====================================================================
-- CatDictionary · 고양이과 동물 도감 (Supabase)
-- 실행: Supabase Dashboard → SQL Editor → New query → 전체 붙여 넣고 Run
-- =====================================================================

-- 삭제하고 다시 구축하고 싶을 때 (기존 데이터가 모두 지워지므로 주의)
DROP TABLE IF EXISTS public.cats;

-- ---------------------------------------------------------------------
-- 1. DDL (Data Definition Language)
-- 수업 songs 테이블 형식(UUID 기본 키, created_at)을 따름
-- 도감은 공용 데이터이므로 user_id 컬럼은 두지 않음
-- 몸무게는 JPA ddl-auto: validate와 맞추기 위해 DOUBLE PRECISION(↔ Kotlin Double) 사용
-- ---------------------------------------------------------------------
CREATE TABLE public.cats (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    name TEXT NOT NULL,                 -- 한글 이름
    english_name TEXT NOT NULL,         -- 영문 이름
    scientific_name TEXT NOT NULL,      -- 학명
    subfamily TEXT NOT NULL CHECK (subfamily IN ('표범아과', '고양이아과')),
    habitat TEXT NOT NULL,              -- 서식지
    weight_kg DOUBLE PRECISION NOT NULL CHECK (weight_kg > 0),  -- 성체 평균 몸무게(대략)
    status TEXT NOT NULL,               -- IUCN 멸종위기 등급
    diet TEXT NOT NULL,                 -- 주요 먹이
    description TEXT NOT NULL,          -- 특징
    image_url TEXT NOT NULL             -- 이미지 URL (이미지 파일이 아니라 주소 문자열만 저장)
);

-- 목록 정렬(created_at) 속도 향상을 위한 인덱스
CREATE INDEX IF NOT EXISTS cats_created_at_idx ON public.cats (created_at DESC);

-- RLS 켜고 정책은 만들지 않음:
-- Supabase Data API(브라우저 직접 접근)는 막히고, Spring Boot의 JDBC(postgres 계정)는 RLS를 따르지 않으므로 접근 가능
-- (수업 Supabase JPA 강의: "JDBC 접속은 RLS 정책을 따르지 않음")
ALTER TABLE public.cats ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------
-- 2. DML (Data Manipulation Language): 초기 데이터 15마리
-- 몸무게는 대략적인 성체 평균, IUCN 등급은 제출 전 IUCN 적색목록에서 다시 확인
-- 문자열 안의 작은따옴표는 '' 로 이스케이프 (Pallas''s Cat)
-- image_url은 먼저 자리표시자를 넣고, 아래 3번 UPDATE로 실제 이미지 주소를 채움
-- ---------------------------------------------------------------------
INSERT INTO public.cats (name, english_name, scientific_name, subfamily, habitat, weight_kg, status, diet, description, image_url) VALUES
('사자', 'Lion', 'Panthera leo', '표범아과', '아프리카 사바나, 인도 기르 숲', 160, '취약(VU)', '얼룩말, 누, 물소', '고양이과에서 유일하게 무리(프라이드)를 지어 생활한다.', 'IMAGE_URL_LION'),
('호랑이', 'Tiger', 'Panthera tigris', '표범아과', '인도, 러시아 극동, 동남아시아 숲', 180, '위기(EN)', '사슴, 멧돼지, 물소', '고양이과에서 가장 크며 줄무늬는 개체마다 다르다.', 'IMAGE_URL_TIGER'),
('표범', 'Leopard', 'Panthera pardus', '표범아과', '아프리카, 아시아', 55, '취약(VU)', '영양, 원숭이, 사슴', '사냥감을 나무 위로 끌어올려 보관한다.', 'IMAGE_URL_LEOPARD'),
('재규어', 'Jaguar', 'Panthera onca', '표범아과', '중남미 열대우림, 습지', 90, '준위협(NT)', '카피바라, 페커리, 카이만', '무는 힘이 매우 강하고 헤엄을 잘 친다.', 'IMAGE_URL_JAGUAR'),
('눈표범', 'Snow Leopard', 'Panthera uncia', '표범아과', '히말라야, 중앙아시아 고산지대', 45, '취약(VU)', '아이벡스, 바랄(푸른양)', '긴 꼬리로 바위 위에서 균형을 잡고 추위를 막는다.', 'IMAGE_URL_SNOW_LEOPARD'),
('구름표범', 'Clouded Leopard', 'Neofelis nebulosa', '표범아과', '히말라야 남부, 동남아시아 숲', 18, '취약(VU)', '원숭이, 작은 사슴, 새', '몸집에 비해 송곳니가 매우 길다.', 'IMAGE_URL_CLOUDED_LEOPARD'),
('치타', 'Cheetah', 'Acinonyx jubatus', '고양이아과', '아프리카 초원, 이란 일부', 50, '취약(VU)', '가젤, 임팔라', '육상 동물 중 가장 빠르게 달린다.', 'IMAGE_URL_CHEETAH'),
('퓨마', 'Cougar', 'Puma concolor', '고양이아과', '북·남아메리카', 60, '관심 필요(LC)', '사슴, 엘크', '포효하지 못하고 대신 휘파람 같은 소리를 낸다.', 'IMAGE_URL_COUGAR'),
('스라소니', 'Eurasian Lynx', 'Lynx lynx', '고양이아과', '유럽, 시베리아, 중앙아시아 숲', 22, '관심 필요(LC)', '노루, 산토끼', '귀 끝의 검은 털 뭉치와 짧은 꼬리가 특징이다.', 'IMAGE_URL_LYNX'),
('서벌', 'Serval', 'Leptailurus serval', '고양이아과', '아프리카 초원, 습지', 12, '관심 필요(LC)', '설치류, 새, 개구리', '몸에 비해 다리와 귀가 매우 길다.', 'IMAGE_URL_SERVAL'),
('카라칼', 'Caracal', 'Caracal caracal', '고양이아과', '아프리카, 중동, 중앙아시아 건조지대', 13, '관심 필요(LC)', '새, 설치류, 작은 영양', '높이 뛰어올라 날아가는 새를 잡는다.', 'IMAGE_URL_CARACAL'),
('마눌고양이', 'Pallas''s Cat', 'Otocolobus manul', '고양이아과', '몽골, 티베트 고원 초원', 3.5, '관심 필요(LC)', '우는토끼(피카), 설치류', '털이 빽빽하고 동공이 동그랗다.', 'IMAGE_URL_PALLAS_CAT'),
('모래고양이', 'Sand Cat', 'Felis margarita', '고양이아과', '사하라, 아라비아 사막', 2.5, '관심 필요(LC)', '사막 설치류, 도마뱀', '발바닥 털 덕분에 뜨거운 모래 위를 걷는다.', 'IMAGE_URL_SAND_CAT'),
('고기잡이삵', 'Fishing Cat', 'Prionailurus viverrinus', '고양이아과', '남·동남아시아 습지', 10, '취약(VU)', '물고기, 개구리, 갑각류', '헤엄을 잘 치며 물속의 물고기를 잡는다.', 'IMAGE_URL_FISHING_CAT'),
('집고양이', 'Domestic Cat', 'Felis catus', '고양이아과', '전 세계 (가축)', 4.5, '해당 없음', '고양이 사료 (양파·초콜릿·포도는 금지)', '약 1만 년 전부터 사람과 함께 살아왔다.', 'IMAGE_URL_DOMESTIC_CAT');

-- ---------------------------------------------------------------------
-- 3. 이미지 URL 채우기 (Wikimedia Commons 이미지 파일 주소, 가로 960px 버전)
-- 다른 사진으로 바꾸려면 작은따옴표 안의 주소만 교체
-- 주소는 웹 페이지가 아니라 "이미지 파일 자체"의 주소여야 함 (새 탭에 붙였을 때 사진만 뜨면 정답)
-- ---------------------------------------------------------------------
UPDATE public.cats SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/020_The_lion_king_Snyggve_in_the_Serengeti_National_Park_Photo_by_Giles_Laurent.jpg/960px-020_The_lion_king_Snyggve_in_the_Serengeti_National_Park_Photo_by_Giles_Laurent.jpg' WHERE english_name = 'Lion';
UPDATE public.cats SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b0/Bengal_tiger_%28Panthera_tigris_tigris%29_female_3_crop.jpg/960px-Bengal_tiger_%28Panthera_tigris_tigris%29_female_3_crop.jpg' WHERE english_name = 'Tiger';
UPDATE public.cats SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/70/African_leopard_male_%28cropped%29.jpg/960px-African_leopard_male_%28cropped%29.jpg' WHERE english_name = 'Leopard';
UPDATE public.cats SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Standing_jaguar.jpg/960px-Standing_jaguar.jpg' WHERE english_name = 'Jaguar';
UPDATE public.cats SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Irbis4.JPG/960px-Irbis4.JPG' WHERE english_name = 'Snow Leopard';
UPDATE public.cats SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/39/Neofelis_nebulosa%2C_Clouded_leopard.jpg/960px-Neofelis_nebulosa%2C_Clouded_leopard.jpg' WHERE english_name = 'Clouded Leopard';
UPDATE public.cats SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/92/Male_cheetah_facing_left_in_South_Africa.jpg/960px-Male_cheetah_facing_left_in_South_Africa.jpg' WHERE english_name = 'Cheetah';
UPDATE public.cats SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d6/Mountain_Lion_in_Glacier_National_Park.jpg/960px-Mountain_Lion_in_Glacier_National_Park.jpg' WHERE english_name = 'Cougar';
UPDATE public.cats SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/49/Lynx_Nationalpark_Bayerischer_Wald_01.jpg/960px-Lynx_Nationalpark_Bayerischer_Wald_01.jpg' WHERE english_name = 'Eurasian Lynx';
UPDATE public.cats SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Servalcropped.png/960px-Servalcropped.png' WHERE english_name = 'Serval';
UPDATE public.cats SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/75/Caracal_on_the_road%2C_early_morning_in_Kgalagadi_%2836173878220%29_%28cropped%29.jpg/960px-Caracal_on_the_road%2C_early_morning_in_Kgalagadi_%2836173878220%29_%28cropped%29.jpg' WHERE english_name = 'Caracal';
UPDATE public.cats SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d6/Manoel.jpg/960px-Manoel.jpg' WHERE english_name = 'Pallas''s Cat';
UPDATE public.cats SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e9/Persian_sand_CAT.jpg/960px-Persian_sand_CAT.jpg' WHERE english_name = 'Sand Cat';
UPDATE public.cats SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Prionailurus_viverrinus_01.jpg/960px-Prionailurus_viverrinus_01.jpg' WHERE english_name = 'Fishing Cat';
UPDATE public.cats SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Siam_lilacpoint.jpg/960px-Siam_lilacpoint.jpg' WHERE english_name = 'Domestic Cat';

-- ---------------------------------------------------------------------
-- 4. 확인용
-- ---------------------------------------------------------------------
-- SELECT name, english_name, subfamily, weight_kg, image_url FROM public.cats ORDER BY created_at, name;
-- SELECT COUNT(*) FROM public.cats WHERE image_url NOT LIKE 'http%';   -- 0이면 15마리 모두 URL 채워짐
