// /** @jsxImportSource @emotion/react */
// import { css } from '@emotion/react'
// import { useState } from 'react'
// import { useNavigate } from 'react-router-dom'
// import {
//   getRecommendedProducts,
// } from '@/features/recommend/apis/RecommendApis'

// type Product = {
//   id: number
//   name: string
//   brand: string
//   price: number
//   imageUrl: string
//   liked: boolean
// }

// const dummyProducts = [
//   {
//     id: 1,
//     name: '베이직 라운드 니트',
//     brand: 'Minimalist Co.',
//     price: 49000,
//     imageUrl:
//       'https://via.placeholder.com/300x400/f0e4d9/333333?text=Product+1',
//     liked: false,
//   },
//   {
//     id: 2,
//     name: '슬림핏 데님 팬츠',
//     brand: 'Urban Style',
//     price: 68000,
//     imageUrl:
//       'https://via.placeholder.com/300x400/c7d3d9/333333?text=Product+2',
//     liked: true,
//   },
//   {
//     id: 3,
//     name: '오버사이즈 후드티',
//     brand: 'Comfy Wear',
//     price: 55000,
//     imageUrl:
//       'https://via.placeholder.com/300x400/e3e3e3/333333?text=Product+3',
//     liked: false,
//   },
//   {
//     id: 4,
//     name: '클래식 트렌치 코트',
//     brand: 'Heritage Label',
//     price: 189000,
//     imageUrl:
//       'https://via.placeholder.com/300x400/a3b18a/ffffff?text=Product+4',
//     liked: false,
//   },
//   {
//     id: 5,
//     name: '와이드 슬랙스',
//     brand: 'Modern Fit',
//     price: 72000,
//     imageUrl:
//       'https://via.placeholder.com/300x400/9b9b9b/ffffff?text=Product+5',
//     liked: false,
//   },
//   {
//     id: 6,
//     name: '롱 가디건',
//     brand: 'Cozy Moments',
//     price: 85000,
//     imageUrl:
//       'https://via.placeholder.com/300x400/d4a373/ffffff?text=Product+6',
//     liked: true,
//   },
//   {
//     id: 7,
//     name: '스트라이프 셔츠',
//     brand: 'Stripe Co.',
//     price: 45000,
//     imageUrl:
//       'https://via.placeholder.com/300x400/8d99ae/ffffff?text=Product+7',
//     liked: false,
//   },
//   {
//     id: 8,
//     name: '플리츠 스커트',
//     brand: 'Chic Look',
//     price: 58000,
//     imageUrl:
//       'https://via.placeholder.com/300x400/edae49/ffffff?text=Product+8',
//     liked: false,
//   },
//   {
//     id: 9,
//     name: '숏패딩',
//     brand: 'Winter Warm',
//     price: 125000,
//     imageUrl:
//       'https://via.placeholder.com/300x400/2b2d42/ffffff?text=Product+9',
//     liked: false,
//   },
//   {
//     id: 10,
//     name: '스탠다드 맨투맨',
//     brand: 'Everyday Comfort',
//     price: 39000,
//     imageUrl:
//       'https://via.placeholder.com/300x400/4a4e69/ffffff?text=Product+10',
//     liked: true,
//   },
//   {
//     id: 11,
//     name: '캐시미어 블렌드 코트',
//     brand: 'Luxury Finds',
//     price: 350000,
//     imageUrl:
//       'https://via.placeholder.com/300x400/8c7c7c/ffffff?text=Product+11',
//     liked: false,
//   },
//   {
//     id: 12,
//     name: '하프넥 니트 스웨터',
//     brand: 'Simple Mood',
//     price: 52000,
//     imageUrl:
//       'https://via.placeholder.com/300x400/96acb7/ffffff?text=Product+12',
//     liked: true,
//   },
//   {
//     id: 13,
//     name: '레더 미니 스커트',
//     brand: 'Edge Style',
//     price: 78000,
//     imageUrl:
//       'https://via.placeholder.com/300x400/5d4a4a/ffffff?text=Product+13',
//     liked: false,
//   },
//   {
//     id: 14,
//     name: '코듀로이 셔츠',
//     brand: 'Vintage Look',
//     price: 65000,
//     imageUrl:
//       'https://via.placeholder.com/300x400/b85d38/ffffff?text=Product+14',
//     liked: false,
//   },
//   {
//     id: 15,
//     name: '플리스 집업',
//     brand: 'Warmth Co.',
//     price: 43000,
//     imageUrl:
//       'https://via.placeholder.com/300x400/7a937a/ffffff?text=Product+15',
//     liked: true,
//   },
//   {
//     id: 16,
//     name: '조거 팬츠',
//     brand: 'Urban Active',
//     price: 59000,
//     imageUrl:
//       'https://via.placeholder.com/300x400/606c38/ffffff?text=Product+16',
//     liked: false,
//   },
//   {
//     id: 17,
//     name: '체크 블레이저',
//     brand: 'Formal Line',
//     price: 155000,
//     imageUrl:
//       'https://via.placeholder.com/300x400/5f4b66/ffffff?text=Product+17',
//     liked: false,
//   },
//   {
//     id: 18,
//     name: '니트 비니',
//     brand: 'Headwear House',
//     price: 28000,
//     imageUrl:
//       'https://via.placeholder.com/300x400/a8dadc/333333?text=Product+18',
//     liked: false,
//   },
//   {
//     id: 19,
//     name: '미니멀 크로스백',
//     brand: 'Simplicity',
//     price: 95000,
//     imageUrl:
//       'https://via.placeholder.com/300x400/3a5a40/ffffff?text=Product+19',
//     liked: false,
//   },
//   {
//     id: 20,
//     name: '숏 슬리브 티셔츠',
//     brand: 'Daily Fit',
//     price: 22000,
//     imageUrl:
//       'https://via.placeholder.com/300x400/1d3557/ffffff?text=Product+20',
//     liked: true,
//   },
// ]
export default function RecommendClothes() {}
//   const [page, setPage] = useState(0)
//   const [products, setProducts] = useState<Product[]>(dummyProducts)
//   const [totalPages, setTotalPages] = useState(1)
//   const [loading, setLoading] = useState(false)
//   const [error, setError] = useState<string | null>(null)
//   const navigate = useNavigate()
//   const pageSize = 10

//   const fetchProducts = useCallback(async () => {
//     setLoading(true)
//     setError(null)
//     try {
//       // 추천 상품 불러오는 api
//       const response = await getRecommendedProducts(page, pageSize)
//       // setProducts(response.data.products)
//       setTotalPages(response.data.totalPages)
//     } catch {
//       setError('상품을 불러오지 못했어요.')
//     } finally {
//       setLoading(false)
//     }
//   }, [page])

//   // useEffect(() => {
//   //   fetchProducts()
//   // }, [fetchProducts])

//   // 찜하기, 찜한 상품 정보(id) 세션 저장
//     const toggleLike = async (productId: number) => {
//     try {
//       const response = await addToWishlist(productId)

//       if (response.status === 200) {
//         // 상태 업데이트
//         setProducts((prev) =>
//           prev.map((p) =>
//             p.id === productId ? { ...p, liked: !p.liked } : p,
//           ),
//         )

//         // sessionStorage에 찜한 상품 id 목록 동기화
//         const likedProductIds: number[] =
//           JSON.parse(sessionStorage.getItem('liked_products') || '[]')

//         const isAlreadyLiked = likedProductIds.includes(productId)

//         if (!isAlreadyLiked) {
//           // 없으면 추가
//           likedProductIds.push(productId)
//           sessionStorage.setItem('liked_products', JSON.stringify(likedProductIds))
//         } else {
//           // 있으면 제거
//           const updatedLikedProductIds = likedProductIds.filter(
//             (id) => id !== productId,
//           )
//           sessionStorage.setItem(
//             'liked_products',
//             JSON.stringify(updatedLikedProductIds),
//           )
//         }
//       }
//     } catch (error) {
//       console.error('찜하기/찜 취소 처리 중 오류 발생:', error)
//     }
//   }

//   // 로컬 찜 토글 (임시)
//   // const toggleLike = (productId: number) => {
//   //   setProducts((prev) =>
//   //     prev.map((p) => (p.id === productId ? { ...p, liked: !p.liked } : p)),
//   //   )
//   // }

//   // 페이지네이션 계산 (API의 totalPages가 없으면 로컬로 계산)
//   const computedTotalPages = Math.max(
//     totalPages || 0,
//     Math.ceil(products.length / pageSize) || 1,
//   )
//   const startIndex = page * pageSize
//   const endIndex = startIndex + pageSize
//   const displayedProducts = products.slice(startIndex, endIndex)

//   const handleProductClick = (productId: number) => {
//     navigate(`/product/${productId}`)
//   }

//   return (
//     <div css={containerStyle}>
//       {loading && <div>로딩 중…</div>}
//       {error && (
//         <div
//           css={css`
//             color: #e03131;
//           `}
//         >
//           {error}
//         </div>
//       )}

//       <ul css={gridStyle}>
//         {displayedProducts.map((p) => (
//           <li key={p.id} css={cardStyle}>
//             <div css={thumbnailStyle} onClick={() => handleProductClick(p.id)}>
//               <img src={p.imageUrl} alt={p.name} css={imageStyle} />
//               <button onClick={() => toggleLike(p.id)} css={likeBtnStyle}>
//                 <span css={likeIconStyle(p.liked)}>{p.liked ? '❤️' : '♡'}</span>
//               </button>
//             </div>

//             <div css={cardBodyStyle}>
//               <div css={brandStyle}>{p.brand}</div>
//               <div css={nameStyle}>{p.name}</div>
//               <div css={priceStyle}>{p.price.toLocaleString()}원</div>
//             </div>
//           </li>
//         ))}
//       </ul>
//       <div css={paginationContainerStyle}>
//         {Array.from({ length: computedTotalPages }, (_, i) => (
//           <button
//             key={i}
//             onClick={() => setPage(i)}
//             css={pageButtonStyle(page === i)}
//           >
//             {i + 1}
//           </button>
//         ))}
//       </div>
//     </div>
//   )
// }

// const containerStyle = css`
//   display: flex;
//   flex-direction: column;
//   padding: 40px;
//   max-width: 1200px;
//   margin: 0 auto;
// `

// const gridStyle = css`
//   list-style: none;
//   margin: 0;
//   padding: 0;
//   display: grid;
//   grid-template-columns: repeat(5, 200px);
//   gap: 16px;

//   @media (max-width: 992px) {
//     grid-template-columns: repeat(3, 1fr);
//     gap: 12px;
//   }

//   @media (max-width: 768px) {
//     grid-template-columns: repeat(2, 1fr);
//     gap: 8px;
//   }
// `

// const cardStyle = css`
//   background: #fff;
//   border-radius: 8px;
//   overflow: hidden;
//   box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
//   display: flex;
//   flex-direction: column;
//   margin: 8px;
//   transition: transform 0.2s ease-in-out;

//   &:hover {
//     transform: translateY(-4px);
//   }
// `

// const thumbnailStyle = css`
//   position: relative;
//   aspect-ratio: 1 / 1;
//   background: #f8f9fa;
// `

// const imageStyle = css`
//   position: absolute;
//   inset: 0;
//   width: 100%;
//   height: 100%;
//   object-fit: cover;
//   border-radius: 8px 8px 0 0;
// `

// const likeBtnStyle = css`
//   position: absolute;
//   top: 8px;
//   right: 8px; /* right 속성 추가 */
//   border: 0;
//   background: rgba(255, 255, 255, 0.9);
//   border-radius: 50%;
//   width: 28px;
//   height: 28px;
//   display: inline-flex;
//   align-items: center;
//   justify-content: center;
//   cursor: pointer;
//   box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
//   transition: background 0.2s ease-in-out;

//   &:hover {
//     background: rgba(255, 255, 255, 1);
//   }
// `

// const likeIconStyle = (liked: boolean) => css`
//   font-size: 14px;
//   color: ${liked ? '#fa5252' : '#adb5bd'};
// `

// const cardBodyStyle = css`
//   display: flex;
//   flex-direction: column;
//   gap: 2px;
//   padding: 8px 10px 10px; \
// `

// const brandStyle = css`
//   font-size: 10px; \
//   color: #868e96;
//   white-space: nowrap; \
//   overflow: hidden;\
//   text-overflow: ellipsis; \
// `

// const nameStyle = css`
//   font-size: 13px;
//   font-weight: 600;
//   color: #212529;
//   white-space: nowrap;
//   overflow: hidden;
//   text-overflow: ellipsis;
// `

// const priceStyle = css`
//   margin-top: 4px;
//   font-size: 12px;
//   font-weight: bold;
//   color: #212529;
// `

// const paginationContainerStyle = css`
//   display: flex;
//   align-items: center;
//   justify-content: center;
//   gap: 8px;
//   margin-top: 32px;
// `

// const pageButtonStyle = (active: boolean, disabled = false) => css`
//   border: 1px solid ${active ? '#333' : '#ddd'};
//   background: ${active ? '#333' : '#fff'};
//   color: ${active ? '#fff' : '#555'};
//   border-radius: 8px;
//   padding: 6px 10px;
//   min-width: 36px;
//   cursor: ${disabled ? 'not-allowed' : 'pointer'};
//   opacity: ${disabled ? 0.6 : 1};
//   font-size: 14px;
//   transition: all 0.2s ease-in-out;

//   &:hover {
//     background: ${active ? '#000' : '#f0f0f0'};
//     border-color: ${active ? '#000' : '#ccc'};
//   }
// `
