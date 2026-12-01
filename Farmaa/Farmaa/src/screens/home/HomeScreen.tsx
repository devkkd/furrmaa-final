import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Image,
  TextInput,
  StatusBar,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import api from '../../config/api';
import { getProductImageUri } from '../../utils/productImage';

// @ts-ignore
import logoImage from '../../assets/logo.png';
import dogFace from '../../assets/images/DogFace.png';
import catFace from '../../assets/images/CatFace.png';
import microphoneIcon from '../../assets/images/microphone-2.png';
import searchIcon from '../../assets/images/search-normal.png';
import filterIcon from '../../assets/images/setting-4.png';
import allForYouIcon from '../../assets/images/Group 27.png';
import medicineIcon from '../../assets/images/Group 29.png';
import accessoriesIcon from '../../assets/images/Group 30.png';
import foodIcon from '../../assets/images/Group 31.png';
import toysIcon from '../../assets/images/Group 32.png';
import supplememtIcon from '../../assets/images/Group 33.png';
import groomingIcon from '../../assets/images/Group 41.png';
import cartIcon from '../../assets/images/shopping-cart.png';
import dogFoodImage from '../../assets/images/dogFood.png';
import dogDietImage from '../../assets/images/dogDiet.png';
import dogSupplementImage from '../../assets/images/dogSupplements.png';
import dogTreatsImage from '../../assets/images/dogTreats.png';
import catFoodImage from '../../assets/images/cat food.png';
import catLitterImage from '../../assets/images/cat litter 1.png';
import catSupplementImage from '../../assets/images/cat Supplements.png';
import catTreatsImage from '../../assets/images/cat Treats.png';
import catToysIcon from '../../assets/images/cat Toys.png';
import catGroomingIcon from '../../assets/images/cat Grooming.png';
import catWalkIcon from '../../assets/images/cat Walk.png';
import catFeedersIcon from '../../assets/images/cat Feeders.png';
import dogBedIcon from '../../assets/images/dogBed.png';
import dogCardCareIcon from '../../assets/images/dogCardiacCare.png';
import dogDewormerIcon from '../../assets/images/dogDewormer.png';
import dogFleaTickIcon from '../../assets/images/dogTick & Fleas.png';
import dogTravelIcon from '../../assets/images/dogTravel.png';
import dogJointCareIcon from '../../assets/images/dogJoint Care.png';
import dogLiverCareIcon from '../../assets/images/dogLiver Care.png';
import dogKidneyCareIcon from '../../assets/images/dogKidney Care.png';
import dogCareBanner from '../../assets/images/image 9.png';
import catCareBanner from '../../assets/images/image 18.png';
import adoptionBanner from '../../assets/images/image 10.png';
import dogToysIcon from '../../assets/images/dogToys.png';
import dogGroomingIcon from '../../assets/images/dogGrooming.png';
import dogWalkIcon from '../../assets/images/dogWalk.png';
import dogFeedersIcon from '../../assets/images/dogFeeders.png';
import dogProduct1Image from '../../assets/images/dogProduct1.png';
import catProduct1Image from '../../assets/images/catProduct1.png';
import helpBanner from '../../assets/images/image 11.png';
import heartIcon from '../../assets/images/heart.png';
import { getBackendCategory } from '../../utils/productCategories';
import { BANNER_ASPECT, getHomeBanners } from '../../data/homeBanners';
import HomeTrainingSection from '../../components/HomeTrainingSection';

const { width } = Dimensions.get('window');
/**
 * Exact 2560×900 art ratio so cover does NOT crop left/right (cut-off fix).
 * Height scales with screen width for responsive fit.
 */
const BANNER_H_PAD = 16;
/** Figma: next banner peeks on the right edge */
const BANNER_PEEK = 28;
const BANNER_GAP = 10;
const bannerSlideWidth = width - BANNER_H_PAD * 2 - BANNER_PEEK;
const bannerSlideHeight = Math.round(bannerSlideWidth / BANNER_ASPECT);
const bannerSnap = bannerSlideWidth + BANNER_GAP;

interface Product {
  _id: string;
  name: string;
  price: number;
  discountPrice?: number;
  images?: string[];
  rating?: number;
  reviews?: number;
  category?: string;
}

const HomeScreen = () => {
  const navigation = useNavigation();
  
  // Helper function for navigation from Tab Navigator to Stack Navigator
  const navigateTo = (screenName: string, params: any = {}) => {
    try {
      const parentNav = navigation.getParent();
      if (parentNav) {
        (parentNav as any).navigate(screenName, params);
      } else {
        (navigation as any).navigate(screenName, params);
      }
    } catch (error) {
      (navigation as any).navigate(screenName, params);
    }
  };
  const { user } = useAuth();
  const [selectedPet, setSelectedPet] = useState<'dog' | 'cat'>('dog');
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  const [currentSideBannerIndex, setCurrentSideBannerIndex] = useState(0);
  const [topProducts, setTopProducts] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [bestDeals, setBestDeals] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [loadingNewArrivals, setLoadingNewArrivals] = useState(false);
  const [loadingBestDeals, setLoadingBestDeals] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());
  const [searchExpanded, setSearchExpanded] = useState(false);
  const searchAnim = useRef(new Animated.Value(0)).current;
  const searchPulse = useRef(new Animated.Value(1)).current;
  const [everydayEssentials, setEverydayEssentials] = useState<
    { id: string; name: string; slug: string; icon: any }[]
  >([]);
  const [wellnessCategories, setWellnessCategories] = useState<
    { id: string; name: string; slug: string; icon: any }[]
  >([]);
  const [loadingHomeCategories, setLoadingHomeCategories] = useState(false);
  const [whyChooseFeatures, setWhyChooseFeatures] = useState<
    { id: string; title: string; description?: string; image: string }[]
  >([]);
  const [whyChooseTagline, setWhyChooseTagline] = useState('');
  const [loadingWhyChoose, setLoadingWhyChoose] = useState(false);
  // Static category list (pehle jaisa – dynamic API fetch nahi)
  const STATIC_HOME_CATEGORIES: { id: string; name: string; slug: string; icon: any }[] = [
    { id: 'all', name: 'All For You', slug: '', icon: allForYouIcon },
    { id: 'food', name: 'Food', slug: 'food', icon: foodIcon },
    { id: 'toys', name: 'Toys', slug: 'toys', icon: toysIcon },
    { id: 'accessories', name: 'Accessories', slug: 'accessories', icon: accessoriesIcon },
    { id: 'grooming', name: 'Grooming', slug: 'grooming', icon: groomingIcon },
    { id: 'health', name: 'Health', slug: 'health', icon: medicineIcon },
    { id: 'bedding', name: 'Bedding', slug: 'bedding', icon: dogBedIcon },
    { id: 'other', name: 'Other', slug: 'other', icon: supplememtIcon },
  ];

  const scrollViewRef = useRef<ScrollView>(null);
  const bannerTimerRef = useRef<NodeJS.Timeout | null>(null);
  const sideBannerTimerRef = useRef<NodeJS.Timeout | null>(null);

  const fetchWishlistIds = async () => {
    try {
      const res = await api.CLIENT.get(api.ENDPOINTS.WISHLIST);
      if (res.data?.wishlist) {
        const ids = new Set<string>();
        res.data.wishlist.forEach((w: any) => {
          if (w.product?._id) ids.add(w.product._id);
        });
        setWishlistIds(ids);
      }
    } catch {
      setWishlistIds(new Set());
    }
  };

  useEffect(() => {
    if (user) fetchWishlistIds();
  }, [user]);

  const toggleWishlist = async (productId: string) => {
    if (!user) {
      navigateTo('Login', {});
      return;
    }
    try {
      const inList = wishlistIds.has(productId);
      if (inList) {
        await api.CLIENT.delete(`${api.ENDPOINTS.WISHLIST}/${productId}`);
        setWishlistIds((prev) => {
          const next = new Set(prev);
          next.delete(productId);
          return next;
        });
      } else {
        await api.CLIENT.post(`${api.ENDPOINTS.WISHLIST}/${productId}`);
        setWishlistIds((prev) => new Set(prev).add(productId));
      }
    } catch (e) {
      // Wishlist toggle failed — ignore
    }
  };

  // Same banners as website Banner.jsx (dog/cat swap)
  const mainBanners = getHomeBanners(selectedPet === 'cat' ? 'cat' : 'dog');
  const bannerWidth = bannerSlideWidth;
  const bannerHeight = bannerSlideHeight;

  // Auto-slide banner effect (matches website ~4s) — snap accounts for peek gap
  useEffect(() => {
    setCurrentBannerIndex(0);
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollTo({ x: 0, animated: false });
    }

    if (bannerTimerRef.current) {
      clearInterval(bannerTimerRef.current);
    }

    const count = mainBanners.length;
    bannerTimerRef.current = setInterval(() => {
      setCurrentBannerIndex((prevIndex) => {
        const nextIndex = (prevIndex + 1) % count;
        if (scrollViewRef.current) {
          scrollViewRef.current.scrollTo({
            x: nextIndex * bannerSnap,
            animated: true,
          });
        }
        return nextIndex;
      });
    }, 4000);

    return () => {
      if (bannerTimerRef.current) {
        clearInterval(bannerTimerRef.current);
      }
    };
  }, [selectedPet, bannerSnap, mainBanners.length]);

  // Category icons – static list (pehle jaisa)
  const categories = STATIC_HOME_CATEGORIES;
  const [selectedCategoryId, setSelectedCategoryId] = useState(categories[0]?.id || 'all');

  const mapHomeCategory = (item: any) => ({
    id: String(item._id || item.slug),
    name: item.name,
    slug: item.slug,
    icon: item.image ? { uri: item.image } : foodIcon,
  });

  const fetchHomeSectionCategories = async () => {
    setLoadingHomeCategories(true);
    try {
      const [everydayRes, wellnessRes] = await Promise.all([
        api.CLIENT.get(`${api.ENDPOINTS.CATEGORIES}/main`, {
          params: { section: 'everyday', petType: selectedPet },
        }),
        api.CLIENT.get(`${api.ENDPOINTS.CATEGORIES}/main`, {
          params: { section: 'wellness', petType: selectedPet },
        }),
      ]);
      setEverydayEssentials((everydayRes.data?.categories || []).map(mapHomeCategory));
      setWellnessCategories((wellnessRes.data?.categories || []).map(mapHomeCategory));
    } catch (error) {
      setEverydayEssentials([]);
      setWellnessCategories([]);
    } finally {
      setLoadingHomeCategories(false);
    }
  };

  const fetchWhyChoose = async () => {
    setLoadingWhyChoose(true);
    try {
      const res = await api.CLIENT.get(api.ENDPOINTS.WHY_CHOOSE);
      const list = res.data?.features || [];
      setWhyChooseFeatures(
        list.map((item: any) => ({
          id: String(item._id),
          title: item.title || '',
          description: item.description || '',
          image: item.image || '',
        }))
      );
      setWhyChooseTagline(res.data?.tagline || '');
    } catch (error) {
      setWhyChooseFeatures([]);
      setWhyChooseTagline('');
    } finally {
      setLoadingWhyChoose(false);
    }
  };

  // Fetch all products based on pet type
  useEffect(() => {
    fetchHomeSectionCategories();
    fetchWhyChoose();
    fetchTopProducts();
    fetchNewArrivals();
    fetchBestDeals();
  }, [selectedPet]);

  const fetchTopProducts = async () => {
    try {
      setLoadingProducts(true);
      const response = await api.CLIENT.get(api.ENDPOINTS.PRODUCTS, {
        params: {
          petType: selectedPet,
        },
      });
      if (response.data?.products) {
        // Get top 6 products (sorted by rating or popularity)
        const sorted = response.data.products
          .sort((a: Product, b: Product) => {
            const ratingA = a.rating || 0;
            const ratingB = b.rating || 0;
            return ratingB - ratingA;
          })
          .slice(0, 6);
        setTopProducts(sorted);
      }
    } catch (error: any) {
      setTopProducts([]);
    } finally {
      setLoadingProducts(false);
    }
  };

  const fetchNewArrivals = async () => {
    try {
      setLoadingNewArrivals(true);
      const response = await api.CLIENT.get(api.ENDPOINTS.PRODUCTS, {
        params: {
          petType: selectedPet,
        },
      });
      if (response.data?.products) {
        // Backend already sorts by createdAt: -1 (newest first)
        // Get first 6 products
        const newProducts = response.data.products.slice(0, 6);
        setNewArrivals(newProducts);
      }
    } catch (error: any) {
      setNewArrivals([]);
    } finally {
      setLoadingNewArrivals(false);
    }
  };

  const fetchBestDeals = async () => {
    try {
      setLoadingBestDeals(true);
      const response = await api.CLIENT.get(api.ENDPOINTS.PRODUCTS, {
        params: {
          petType: selectedPet,
          bestDeals: 'true',
          limit: 6,
        },
      });
      if (response.data?.products) {
        setBestDeals(response.data.products.slice(0, 6));
      }
    } catch (error: any) {
      setBestDeals([]);
    } finally {
      setLoadingBestDeals(false);
    }
  };

  const formatPrice = (price: number) => {
    return `₹${price.toLocaleString('en-IN')}`;
  };

  const getProductImage = (product: Product) => {
    if (getProductImageUri(product)) return null;
    return selectedPet === 'dog' ? '🦴' : '🐟';
  };

  const handleVoiceSearch = () => {
    navigateTo('Products', { 
      petType: selectedPet,
      voiceSearch: true 
    });
  };

  const openSearch = () => {
    setSearchExpanded(true);
    Animated.spring(searchAnim, {
      toValue: 1,
      useNativeDriver: false,
      friction: 7,
    }).start();
  };

  const closeSearchBar = () => {
    Animated.timing(searchAnim, {
      toValue: 0,
      duration: 180,
      useNativeDriver: false,
    }).start(() => setSearchExpanded(false));
  };

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(searchPulse, { toValue: 1.12, duration: 700, useNativeDriver: true }),
        Animated.timing(searchPulse, { toValue: 1, duration: 700, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [searchPulse]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.headerLeft}>
            <View style={styles.logoWrap}>
              <Image source={logoImage} style={styles.logo} resizeMode="cover" />
            </View>
            <View style={styles.headerTextContainer}>
              <Text style={styles.logoText}>FURRMAA</Text>
              <Text style={styles.tagline}>WHERE EVERY TAIL FEELS AT HOME</Text>
            </View>
          </View>
          <TouchableOpacity onPress={() => navigateTo('Cart', {})}>
            <View style={styles.cartIconContainer}>
              <Image source={cartIcon} style={styles.cartIcon} resizeMode="contain"/>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Pet Type Tabs */}
        <View style={styles.tabsBackground}>
          <View style={styles.tabsContainer}>
            <TouchableOpacity
              style={[
                styles.tabButton,
                selectedPet === 'dog' && [styles.tabButtonActive, { backgroundColor: '#1F2E46' }],
              ]}
              onPress={() => setSelectedPet('dog')}
            >
              <Image source={dogFace} style={{width: 18, height: 18}} resizeMode="contain"/>
              <Text
                style={[
                  styles.tabText,
                  selectedPet === 'dog' && styles.tabTextActiveDog,
                ]}
              >
                Dog Essentials
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.tabButton,
                selectedPet === 'cat' && [styles.tabButtonActive, { backgroundColor: '#95E562' }],
              ]}
              onPress={() => setSelectedPet('cat')}
            >
              <Image source={catFace} style={{width: 18, height: 18}} resizeMode="contain"/>
              <Text
                style={[
                  styles.tabText,
                  selectedPet === 'cat' && styles.tabTextActiveCat,
                ]}
              >
                Cat Essentials
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Search Bar — icon with pulse; expands to full bar */}
        <View style={styles.searchContainer}>
          {!searchExpanded ? (
            <TouchableOpacity
              style={styles.searchIconOnly}
              onPress={openSearch}
              activeOpacity={0.85}
            >
              <Animated.View style={{ transform: [{ scale: searchPulse }] }}>
                <Image source={searchIcon} style={{ width: 18, height: 18 }} resizeMode="contain" />
              </Animated.View>
              <Text style={styles.searchIconHint}>Search</Text>
            </TouchableOpacity>
          ) : (
            <Animated.View
              style={[
                styles.searchBox,
                {
                  flex: 1,
                  opacity: searchAnim,
                  transform: [
                    {
                      scaleX: searchAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.85, 1],
                      }),
                    },
                  ],
                },
              ]}
            >
              <TouchableOpacity
                style={styles.searchInputContainer}
                onPress={() => {
                  closeSearchBar();
                  navigateTo('Search', {});
                }}
              >
                <Animated.View style={{ transform: [{ scale: searchPulse }], marginRight: 8 }}>
                  <Image source={searchIcon} style={{ width: 18, height: 18 }} resizeMode="contain" />
                </Animated.View>
                <Text style={styles.searchPlaceholder}>Search</Text>
              </TouchableOpacity>
              <View style={styles.verticalDivider} />
              <TouchableOpacity style={styles.micButton} onPress={handleVoiceSearch}>
                <Image source={microphoneIcon} style={{ width: 18, height: 18 }} resizeMode="contain" />
              </TouchableOpacity>
            </Animated.View>
          )}
          <TouchableOpacity
            style={styles.filterButton}
            onPress={() => navigateTo('Filter', { petType: selectedPet })}
          >
            <Image source={filterIcon} style={{ width: 18, height: 18 }} resizeMode="contain" />
          </TouchableOpacity>
        </View>

        {/* Category Icons - Horizontal Scroll */}
        <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoriesScroll}
          contentContainerStyle={styles.categoriesContent}
        >
          {categories.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={styles.categoryItem}
              onPress={() => {
                setSelectedCategoryId(category.id);
                const slug = (category as any).slug ?? getBackendCategory(category.name);
                navigateTo('Products', {
                  petType: selectedPet,
                  ...(slug ? { filters: { category: [slug] } } : {}),
                });
              }}
            >
              <View style={styles.categoryIcon}>
                <Image
                  source={category.icon}
                  style={styles.categoryIconText}
                  resizeMode="contain"
                />
              </View>
              <Text style={styles.categoryName} numberOfLines={2}>
                {category.name}
              </Text>
              <View
                style={[
                  styles.activeBar,
                  selectedCategoryId === category.id && styles.activeBarActive,
                ]}
              />
            </TouchableOpacity>
          ))}
        </ScrollView>
        <View style={styles.horizontalDivider} />
        </View>

        {/* Promotional Banners — Figma peek: next card slightly visible */}
        <View style={styles.bannersContainer}>
          <View style={[styles.mainBannerWrapper, { height: bannerHeight }]}>
            <ScrollView
              ref={scrollViewRef}
              horizontal
              pagingEnabled={false}
              decelerationRate="fast"
              snapToInterval={bannerSnap}
              snapToAlignment="start"
              disableIntervalMomentum
              showsHorizontalScrollIndicator={false}
              scrollEnabled={true}
              style={styles.bannerScrollView}
              onMomentumScrollEnd={(e) => {
                const idx = Math.round(
                  e.nativeEvent.contentOffset.x / bannerSnap
                );
                setCurrentBannerIndex(
                  Math.max(0, Math.min(idx, mainBanners.length - 1))
                );
              }}
              contentContainerStyle={styles.bannerContent}
            >
              {mainBanners.map((banner, index) => (
                <TouchableOpacity
                  key={banner.id}
                  activeOpacity={0.95}
                  onPress={() => {
                    if (banner.id === 'dog-10') {
                      navigateTo('Training', {});
                      return;
                    }
                    navigateTo('Products', {
                      petType: selectedPet,
                      filters: banner.category
                        ? { category: [banner.category] }
                        : undefined,
                    });
                  }}
                  style={[
                    styles.mainBanner,
                    {
                      width: bannerWidth,
                      height: bannerHeight,
                      marginRight:
                        index === mainBanners.length - 1 ? 0 : BANNER_GAP,
                    },
                  ]}
                >
                  <Image
                    source={banner.image}
                    style={styles.mainBannerImage}
                    resizeMode="cover"
                  />
                  <View style={styles.bannerScrim} />
                  <View style={styles.bannerCounter}>
                    <Text style={styles.bannerCounterText}>
                      {index + 1}/{mainBanners.length}
                    </Text>
                  </View>
                  <View style={styles.bannerCopy}>
                    <Text style={styles.bannerEyebrow} numberOfLines={1}>
                      {banner.title}
                    </Text>
                    <Text style={styles.bannerHeading} numberOfLines={2}>
                      {banner.heading}
                    </Text>
                    <Text style={styles.bannerSubHeading} numberOfLines={1}>
                      {banner.subHeading}
                    </Text>
                    <View style={styles.bannerCta}>
                      <Text style={styles.bannerCtaText}>{banner.button}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <View style={styles.bannerIndicators}>
              {mainBanners.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.indicatorDot,
                    currentBannerIndex === index && styles.indicatorDotActive,
                  ]}
                />
              ))}
            </View>
          </View>
        </View>

        {/* Everyday Essentials */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Everyday Essentials</Text>
          {loadingHomeCategories ? (
            <ActivityIndicator color="#1F2E46" style={{ marginVertical: 16 }} />
          ) : (
          <View style={styles.essentialsGrid}>
            {everydayEssentials.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.essentialCard}
                onPress={() => {
                  navigateTo('Products', {
                    petType: selectedPet,
                    filters: { category: [item.slug || getBackendCategory(item.name)] },
                  });
                }}
              >
                <View style={styles.essentialIcon}>
                  <Image source={item.icon} style={styles.essentialIconImage} resizeMode='contain'/>
                </View>
                <Text style={styles.essentialName} numberOfLines={2}>
                  {item.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          )}
        </View>

        {/* Website PetCard — Dog/Cat Training + Hire Trainer */}
        <HomeTrainingSection
          petType={selectedPet === 'cat' ? 'cat' : 'dog'}
          onOpenTraining={() => navigateTo('Training', {})}
        />

        {/* All Round Wellness */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>All Round Wellness</Text>
          {loadingHomeCategories ? (
            <ActivityIndicator color="#1F2E46" style={{ marginVertical: 16 }} />
          ) : (
          <View style={styles.wellnessGrid}>
            {wellnessCategories.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.wellnessCard}
                onPress={() => {
                  navigateTo('Products', {
                    petType: selectedPet,
                    filters: { category: [item.slug || getBackendCategory(item.name)] },
                  });
                }}
              >
                <View style={styles.wellnessIcon}>
                  <Image source={item.icon} style={styles.wellnessIconImage} resizeMode='contain'/>
                </View>
                <Text style={styles.wellnessName} numberOfLines={2}>
                  {item.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          )}
        </View>

        {/* Find a New Friend Banner / We Care Banner */}
        <View style={styles.careBanner}>
          <Image
            source={selectedPet === 'cat' ? catCareBanner : dogCareBanner}
            style={styles.careBannerImage}
            resizeMode="cover"
          />
          <View style={styles.careBannerOverlay}>
            <Text style={styles.careBannerTitle}>We Care About Your Pet</Text>
            <Text style={styles.careBannerSub}>
              Trusted food, health & everyday essentials — curated for happier tails.
            </Text>
            <TouchableOpacity
              style={styles.careBannerCta}
              onPress={() => navigateTo('Products', { petType: selectedPet })}
            >
              <Text style={styles.careBannerCtaText}>Shop Care →</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Top Selling Products */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Top-Selling Products</Text>
            <TouchableOpacity onPress={() => navigateTo('Products', { petType: selectedPet })}>
              <Text style={styles.seeAllText}>See All &gt;</Text>
            </TouchableOpacity>
          </View>
          {loadingProducts ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color="#1E3A8A" />
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.productsScrollContent}
            >
              {topProducts.length > 0 ? (
                topProducts.map((product) => {
                  const displayPrice = product.discountPrice || product.price;
                  const originalPrice = product.discountPrice ? product.price : null;
                  
                  return (
                    <TouchableOpacity
                      key={product._id}
                      style={styles.productCardHorizontal}
                      onPress={() => navigateTo('ProductDetail', { productId: product._id, product: null })}
                    >
                      <View style={styles.productImageContainerHorizontal}>
                        {getProductImageUri(product) ? (
                          <Image 
                            source={{ uri: getProductImageUri(product)! }} 
                            style={styles.productImageHorizontal} 
                            resizeMode="cover" 
                          />
                        ) : (
                          <View style={styles.productImageHorizontal}>
                            <Text style={styles.productEmoji}>{getProductImage(product)}</Text>
                          </View>
                        )}
                      </View>
                      <Text style={styles.productName} numberOfLines={2}>
                        {product.name}
                      </Text>
                      {(product.rating ?? 0) > 0 && (
                        <View style={styles.productRating}>
                          <Text style={styles.ratingStars}>
                            {'⭐'.repeat(Math.floor(product.rating!))}
                          </Text>
                          {(product.reviews ?? 0) > 0 && (
                            <Text style={styles.reviewsText}>({product.reviews})</Text>
                          )}
                        </View>
                      )}
                      <View style={styles.productFooter}>
                        <View>
                          <Text style={styles.productPrice}>{formatPrice(displayPrice)}</Text>
                          {originalPrice && (
                            <Text style={styles.originalPrice}>{formatPrice(originalPrice)}</Text>
                          )}
                        </View>
                        <TouchableOpacity
                          style={styles.addButton}
                          onPress={() => navigateTo('Cart', { product: { _id: product._id, name: product.name, price: product.price, discountPrice: displayPrice, image: product.images?.[0], images: product.images }, quantity: 1 })}
                        >
                          <Text style={styles.addButtonText}>ADD</Text>
                        </TouchableOpacity>
                      </View>
                    </TouchableOpacity>
                  );
                })
              ) : (
                <View style={styles.emptyProducts}>
                  <Text style={styles.emptyProductsText}>No products available</Text>
                </View>
              )}
            </ScrollView>
          )}
        </View>


        {/* Find Pets for Adoption Banner */}
        <TouchableOpacity
          style={styles.adoptionBanner}
          onPress={() => navigateTo('Adoption', {})}
        >
          <Image source={adoptionBanner} style={styles.trainingBannerImage} resizeMode="cover"/>
        </TouchableOpacity>

        {/* New Arrivals */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>New Arrivals</Text>
            <TouchableOpacity onPress={() => navigateTo('Products', { petType: selectedPet })}>
              <Text style={styles.seeAllText}>See All &gt;</Text>
            </TouchableOpacity>
          </View>

          {loadingNewArrivals ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color="#1E3A8A" />
            </View>
          ) : (
            <View style={styles.productsGrid}>
              {newArrivals.length > 0 ? (
                newArrivals.map((product) => {
                  const displayPrice = product.discountPrice || product.price;
                  const originalPrice = product.discountPrice ? product.price : null;
                  
                  return (
                    <TouchableOpacity
                      key={product._id}
                      style={styles.productCard}
                      onPress={() => navigateTo('ProductDetail', { productId: product._id, product: null })}
                    >
                      <TouchableOpacity
                        style={styles.wishlistIcon}
                        onPress={() => product._id && toggleWishlist(product._id)}
                      >
                        <Image
                          source={heartIcon}
                          style={{ width: 20, height: 20, tintColor: wishlistIds.has(product._id) ? 'red' : '#1F2937' }}
                          resizeMode="contain"
                        />
                      </TouchableOpacity>

                      <View style={styles.productImageContainer}>
                        {getProductImageUri(product) ? (
                          <Image 
                            source={{ uri: getProductImageUri(product)! }} 
                            style={styles.productImage} 
                            resizeMode="cover" 
                          />
                        ) : (
                          <View style={styles.productImage}>
                            <Text style={styles.productEmoji}>{getProductImage(product)}</Text>
                          </View>
                        )}
                      </View>

                      <TouchableOpacity
                        style={styles.addButton}
                        onPress={() => navigateTo('Cart', { product: { _id: product._id, name: product.name, price: product.price, discountPrice: displayPrice, image: product.images?.[0], images: product.images }, quantity: 1 })}
                      >
                        <Text style={styles.addButtonText}>ADD</Text>
                      </TouchableOpacity>

                      <Text style={styles.productName} numberOfLines={2}>
                        {product.name}
                      </Text>

                      {(product.rating ?? 0) > 0 && (
                        <View style={styles.productRating}>
                          <Text style={styles.ratingStars}>
                            {'⭐'.repeat(Math.floor(product.rating!))}
                          </Text>
                          {(product.reviews ?? 0) > 0 && (
                            <Text style={styles.reviewsText}>({product.reviews})</Text>
                          )}
                        </View>
                      )}

                      <View style={styles.priceRow}>
                        <Text style={styles.productPrice}>{formatPrice(displayPrice)}</Text>
                        {originalPrice && (
                          <Text style={styles.oldPrice}>{formatPrice(originalPrice)}</Text>
                        )}
                      </View>
                    </TouchableOpacity>
                  );
                })
              ) : (
                <View style={styles.emptyProducts}>
                  <Text style={styles.emptyProductsText}>No new products available</Text>
                </View>
              )}
            </View>
          )}
        </View>

        {/* Help Banner */}
        <TouchableOpacity
          style={styles.helpBanner}
          onPress={() => navigateTo('Hope', {})}
          activeOpacity={0.95}
        >
          <Image source={helpBanner} style={styles.helpBannerImage} resizeMode="cover" />
          <View style={styles.helpBannerOverlay}>
            <Text style={styles.helpBannerTitle}>We're here to help you find your pet</Text>
            <Text style={styles.helpBannerSub}>
              Lost, found & adoption support from the Furrmaa Hope community.
            </Text>
            <View style={styles.helpBannerActions}>
              <View style={styles.helpBannerBtnPrimary}>
                <Text style={styles.helpBannerBtnPrimaryText}>I Lost a Pet</Text>
              </View>
              <View style={styles.helpBannerBtnSecondary}>
                <Text style={styles.helpBannerBtnSecondaryText}>I Found a Pet</Text>
              </View>
            </View>
          </View>
        </TouchableOpacity>

        {/* Best Deals */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Best Deals</Text>
            <TouchableOpacity onPress={() => navigateTo('Products', { petType: selectedPet })}>
              <Text style={styles.seeAllText}>See All &gt;</Text>
            </TouchableOpacity>
          </View>

          {loadingBestDeals ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color="#1E3A8A" />
            </View>
          ) : (
            <View style={styles.productsGrid}>
              {bestDeals.length > 0 ? (
                bestDeals.map((product) => {
                  const displayPrice = product.discountPrice || product.price;
                  const originalPrice = product.discountPrice ? product.price : null;
                  
                  return (
                    <TouchableOpacity
                      key={product._id}
                      style={styles.productCard}
                      onPress={() => navigateTo('ProductDetail', { productId: product._id, product: null })}
                    >
                      <TouchableOpacity
                        style={styles.wishlistIcon}
                        onPress={() => product._id && toggleWishlist(product._id)}
                      >
                        <Image
                          source={heartIcon}
                          style={{ width: 20, height: 20, tintColor: wishlistIds.has(product._id) ? 'red' : '#1F2937' }}
                          resizeMode="contain"
                        />
                      </TouchableOpacity>

                      <View style={styles.productImageContainer}>
                        {getProductImageUri(product) ? (
                          <Image 
                            source={{ uri: getProductImageUri(product)! }} 
                            style={styles.productImage} 
                            resizeMode="cover" 
                          />
                        ) : (
                          <View style={styles.productImage}>
                            <Text style={styles.productEmoji}>{getProductImage(product)}</Text>
                          </View>
                        )}
                      </View>

                      <TouchableOpacity
                        style={styles.addButton}
                        onPress={() => navigateTo('Cart', { product: { _id: product._id, name: product.name, price: product.price, discountPrice: displayPrice, image: product.images?.[0], images: product.images }, quantity: 1 })}
                      >
                        <Text style={styles.addButtonText}>ADD</Text>
                      </TouchableOpacity>

                      <Text style={styles.productName} numberOfLines={2}>
                        {product.name}
                      </Text>

                      {(product.rating ?? 0) > 0 && (
                        <View style={styles.productRating}>
                          <Text style={styles.ratingStars}>
                            {'⭐'.repeat(Math.floor(product.rating!))}
                          </Text>
                          {(product.reviews ?? 0) > 0 && (
                            <Text style={styles.reviewsText}>({product.reviews})</Text>
                          )}
                        </View>
                      )}

                      <View style={styles.priceRow}>
                        <Text style={styles.productPrice}>{formatPrice(displayPrice)}</Text>
                        {originalPrice && (
                          <Text style={styles.oldPrice}>{formatPrice(originalPrice)}</Text>
                        )}
                      </View>
                    </TouchableOpacity>
                  );
                })
              ) : (
                <View style={styles.emptyProducts}>
                  <Text style={styles.emptyProductsText}>No deals available</Text>
                </View>
              )}
            </View>
          )}
        </View>

        {/* Why Pet Parents Choose Furrmaa */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Why Pet Parents Choose Furrmaa</Text>
          {loadingWhyChoose ? (
            <ActivityIndicator color="#1F2E46" style={{ marginVertical: 16 }} />
          ) : whyChooseFeatures.length === 0 ? (
            <Text style={styles.emptyProductsText}>No features available</Text>
          ) : (
            <View style={styles.whyChooseGrid}>
              {whyChooseFeatures.map((item) => (
                <View key={item.id} style={styles.whyChooseCard}>
                  {item.image ? (
                    <Image source={{ uri: item.image }} style={styles.whyChooseIcon} resizeMode="contain" />
                  ) : (
                    <View style={styles.whyChooseIconPlaceholder} />
                  )}
                  <Text style={styles.whyChooseTitle} numberOfLines={3}>
                    {item.title}
                  </Text>
                  {item.description ? (
                    <Text style={styles.whyChooseDesc} numberOfLines={3}>
                      {item.description}
                    </Text>
                  ) : null}
                </View>
              ))}
            </View>
          )}
          {whyChooseTagline ? (
            <View style={styles.whyChooseTaglineBox}>
              <Text style={styles.whyChooseTagline}>{whyChooseTagline}</Text>
            </View>
          ) : null}
        </View>

        {/* Footer Text */}
        <View style={styles.footerTextContainer}>
          <Text style={styles.footerSmallText}>
            Made With Gentle Care in Jaipur, India
          </Text>

          <Text style={styles.footerMainText}>
            Because Your Pet{'\n'}Deserves the Very Best 🐾
          </Text>
        </View>

        {/* Bottom Padding */}
        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 15,
    backgroundColor: '#FFFFFF',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  logoWrap: {
    width: 46,
    height: 46,
    marginRight: 10,
    overflow: 'hidden',
    // No ring / border — crop outer gray ring from logo asset
    backgroundColor: 'transparent',
  },
  logo: {
    width: 54,
    height: 54,
    marginLeft: -4,
    marginTop: -4,
  },
  headerTextContainer: {
    flex: 1,
  },
  logoText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 2,
  },
  tagline: {
    fontSize: 10,
    color: '#6B7280',
    fontWeight: '700',
  },
  cartIcon: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
  },
  cartIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D9DCE2',
    backgroundColor: '#F9FBFF',
    alignItems: 'center',     
    justifyContent: 'center', 
  },
    tabsBackground: {
    backgroundColor: '#F9FBFF', 
    borderWidth: 1,
    borderColor: '#D9DCE2',
    borderRadius: 24,
    marginHorizontal: 12,
    marginVertical: 6,
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 4,
    paddingVertical: 4,
    gap: 6,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    minHeight: 36,
  },
  tabIcon: {
    fontSize: 14,
  },
  tabButtonActive: {
    backgroundColor: '#1F2E46', // Navy blue for dog, will be overridden for cat
    borderColor: '#1E3A8A',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
  },
  tabTextActiveCat: {
    color: '#000000',
  },
  tabTextActiveDog: {
    color: '#ffffff',
  },
  verticalDivider: {
  width: 2,
  backgroundColor: '#D9DCE2',
  alignSelf: 'stretch',
  marginLeft: 4,
  marginRight: -10,
},
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingBottom: 8,
    gap: 8,
    alignItems: 'center',
    marginTop: 6,
  },
  searchIconOnly: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#D9DCE2',
    gap: 8,
  },
  searchIconHint: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#D9DCE2',
  },
  filterButton: {
    padding: 10,
    backgroundColor: '#1F2E46',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#1F2937',
  },
  searchPlaceholder: {
    flex: 1,
    fontSize: 14,
    color: '#9CA3AF',
  },
  micButton: {
    marginLeft: 10,
    padding: 5,
    marginRight: -10,
  },

  categoriesScroll: {
    marginBottom: 8,
  },
  categoriesContent: {
    paddingHorizontal: 12,
    gap: 8,
    alignItems: 'flex-start',
  },
  categoryItem: {
    alignItems: 'center',
    width: 58,
  },
  categoryIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    overflow: 'hidden',
  },
  categoryIconText: {
    height: 20,
    width: 20,
  },
  categoryName: {
    fontSize: 11,
    color: '#1F2E46',
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 13,
    width: '100%',
    fontWeight: '500',
  },
  horizontalDivider: {
    height: 1,
    backgroundColor: '#D9DCE2',
    marginBottom: 10,
    marginTop: 6,
  },
  activeBar: {
    height: 2,
    width: '50%',
    backgroundColor: 'transparent',
    marginTop: 6,
    borderRadius: 10,
    alignSelf: 'center',
  },
  activeBarActive: {
    backgroundColor: '#1E3A8A',
  },

  bannersContainer: {
    flexDirection: 'row',
    paddingLeft: BANNER_H_PAD,
    paddingRight: 0,
    marginBottom: 20,
    marginTop: 8,
  },
  mainBannerWrapper: {
    flex: 1,
    position: 'relative',
    overflow: 'visible',
  },
  bannerScrollView: {
    flexGrow: 0,
  },
  bannerContent: {
    paddingRight: BANNER_H_PAD,
  },
  mainBanner: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#E8E0D5',
    position: 'relative',
  },
  bannerCounter: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 4,
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  bannerCounterText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  mainBannerImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  bannerScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.08)',
  },
  bannerCopy: {
    flex: 1,
    justifyContent: 'center',
    maxWidth: '55%',
    paddingHorizontal: 12,
    paddingVertical: 10,
    zIndex: 2,
  },
  bannerEyebrow: {
    fontSize: 9,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  bannerHeading: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 17,
  },
  bannerSubHeading: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.95)',
    marginTop: 2,
  },
  bannerCta: {
    marginTop: 6,
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  bannerCtaText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#111827',
  },
  bannerIndicators: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    bottom: 8,
    left: 0,
    right: 0,
    gap: 6,
    zIndex: 3,
  },
  indicatorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  indicatorDotActive: {
    backgroundColor: '#FFFFFF',
    width: 20,
  },
  sideBanner: {
    flex: 1,
    height: 160,
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 15,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  sideBannerIndicator: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  indicatorText: {
    fontSize: 10,
    color: '#1F2937',
    fontWeight: '600',
  },
  sideBannerText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 10,
  },
  sideBannerEmoji: {
    fontSize: 50,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 28,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E3A8A',
  },
  essentialsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    columnGap: 10,
    rowGap: 16,
    marginTop: 8,
  },
  essentialCard: {
    width: (width - 40 - 30) / 4,
    alignItems: 'center',
  },
  essentialIcon: {
    width: '100%',
    aspectRatio: 0.85,
    borderRadius: 14,
    backgroundColor: '#EBF3FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    overflow: 'hidden',
  },
  essentialIconImage: {
    width: '70%',
    height: '70%',
  },
  essentialIconText: {
    fontSize: 24,
  },
  essentialName: {
    fontSize: 11,
    color: '#1F2937',
    textAlign: 'center',
    minHeight: 28,
    paddingHorizontal: 2,
  },
  trainingBanner: {
    marginBottom: 50,
    marginTop: 30,
    height: 100,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    position: 'relative',
  },
  trainingBannerImage: {
    width: '100%',
    height: undefined,
    aspectRatio: 16 / 7,
    borderRadius: 12,
  },
  trainingBannerText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    position: 'absolute',
    zIndex: 1,
    top: 5,
    left: 40,
  },
  wellnessGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    columnGap: 10,
    rowGap: 16,
    marginTop: 8,
  },
  wellnessCard: {
    width: (width - 40 - 30) / 4,
    alignItems: 'center',
  },
  wellnessIcon: {
    width: '100%',
    aspectRatio: 0.85,
    borderRadius: 14,
    backgroundColor: '#FCEBFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    overflow: 'hidden',
  },
  wellnessIconImage: {
    width: '70%',
    height: '70%',
  },
  wellnessName: {
    fontSize: 11,
    color: '#1F2937',
    textAlign: 'center',
    minHeight: 28,
    paddingHorizontal: 2,
  },
  whyChooseGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    columnGap: 12,
    rowGap: 18,
    marginTop: 8,
  },
  whyChooseCard: {
    width: (width - 40 - 24) / 3,
    alignItems: 'center',
  },
  whyChooseIcon: {
    width: 64,
    height: 64,
    marginBottom: 8,
  },
  whyChooseIconPlaceholder: {
    width: 64,
    height: 64,
    marginBottom: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
  },
  whyChooseTitle: {
    fontSize: 11,
    fontWeight: '600',
    color: '#374151',
    textAlign: 'center',
    minHeight: 36,
    lineHeight: 14,
    paddingHorizontal: 2,
  },
  whyChooseDesc: {
    fontSize: 10,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 4,
    paddingHorizontal: 4,
    lineHeight: 14,
  },
  whyChooseTaglineBox: {
    marginTop: 16,
    marginHorizontal: 4,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
  },
  whyChooseTagline: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4B5563',
    textAlign: 'center',
    lineHeight: 22,
  },
  careBanner: {
    marginHorizontal: 16,
    marginBottom: 28,
    marginTop: 8,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#B8D4F0',
    minHeight: 148,
    position: 'relative',
  },
  careBannerImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
    opacity: 0.45,
  },
  careBannerOverlay: {
    paddingVertical: 18,
    paddingHorizontal: 18,
    maxWidth: '72%',
  },
  careBannerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1F2E46',
    marginBottom: 6,
  },
  careBannerSub: {
    fontSize: 12,
    lineHeight: 17,
    color: '#374151',
    marginBottom: 12,
  },
  careBannerCta: {
    alignSelf: 'flex-start',
    backgroundColor: '#1F2E46',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  careBannerCtaText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  findFriendBanner: {
    marginHorizontal: 16,
    marginBottom: 28,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#F3F4F6',
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  productCard: {
    width: '31%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 6,
    marginBottom: 16,
    position: 'relative',
    elevation: 0,
    shadowColor: 'transparent',
    overflow: 'visible',
  },
  productCardHorizontal: {
    width: 160,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 6,
    marginRight: 10,
    position: 'relative',
    elevation: 0,
    shadowColor: 'transparent',
  },

  wishlistIcon: {
    width: 24,
    height: 24,
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 10,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  productImageContainer: {
    width: '100%',
    height: 132,
    marginBottom: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    overflow: 'hidden',
  },
  productImageContainerHorizontal: {
    width: '100%',
    height: 140,
    marginBottom: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    overflow: 'hidden',
  },
  productImage: {
    width: '100%',
    height: 132,
    borderRadius: 8,
  },
  productImageHorizontal: {
    width: '100%',
    height: 140,
    borderRadius: 8,
  },
  productEmoji: {
    fontSize: 40,
  },

  addButton: {
    position: 'absolute',
    right: 10,
    top: 108,
    borderWidth: 1,
    borderColor: '#6D28D9',
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: '#fff',
    zIndex: 5,
  },

  addButtonText: {
    color: '#6D28D9',
    fontWeight: '600',
    fontSize: 12,
  },

  productName: {
    fontSize: 12,
    color: '#111827',
    marginTop: 8,
    minHeight: 34,
    lineHeight: 16,
  },

  productRating: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },

  ratingStars: {
    color: '#F59E0B',
    fontSize: 12,
  },

  reviewsText: {
    fontSize: 11,
    color: '#6B7280',
  },

  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  productPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#111827',
  },
  originalPrice: {
    fontSize: 12,
    color: '#9CA3AF',
    textDecorationLine: 'line-through',
  },
  oldPrice: {
    fontSize: 12,
    color: '#9CA3AF',
    textDecorationLine: 'line-through',
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  emptyProducts: {
    padding: 40,
    alignItems: 'center',
  },
  emptyProductsText: {
    fontSize: 14,
    color: '#6B7280',
  },
  productsScrollContent: {
    paddingHorizontal: 10,
  },
  productFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 8,
  },
  adoptionBanner: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 28,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F3F4F6',
  },
  helpBanner: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 28,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#E8DFF5',
    minHeight: 168,
    position: 'relative',
  },
  helpBannerImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
    opacity: 0.35,
  },
  helpBannerOverlay: {
    paddingVertical: 18,
    paddingHorizontal: 16,
    maxWidth: '78%',
  },
  helpBannerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1F2E46',
    lineHeight: 22,
    marginBottom: 6,
  },
  helpBannerSub: {
    fontSize: 12,
    lineHeight: 17,
    color: '#4B5563',
    marginBottom: 12,
  },
  helpBannerActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  helpBannerBtnPrimary: {
    backgroundColor: '#1F2E46',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  helpBannerBtnPrimaryText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  helpBannerBtnSecondary: {
    borderWidth: 1,
    borderColor: '#1F2E46',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  helpBannerBtnSecondaryText: {
    color: '#1F2E46',
    fontSize: 11,
    fontWeight: '700',
  },
  adoptionBannerText: {
    flex: 1,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginRight: 10,
  },
  adoptionBannerIcons: {
    flexDirection: 'row',
    gap: 10,
  },
  adoptionBannerEmoji: {
    fontSize: 40,
  },
  bottomPadding: {
    height: 56,
  },
  footerTextContainer: {
    marginTop: 24,
    marginBottom: 24,
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 12,
  },

  footerSmallText: {
    fontSize: 13,
    color: '#9CA3AF',
    marginBottom: 12,
    textAlign: 'center',
  },

  footerMainText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 34,
    paddingBottom: 8,
  },
});

export default HomeScreen;
