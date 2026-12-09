import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Image
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { StackScreenProps } from '@react-navigation/stack';
import { Database } from '../database/Database';
import { GoogleDriveService, type GoogleDriveUser } from '../services/GoogleDriveService';
import { theme as defaultTheme } from '../theme';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../components/ToastProvider';
import { triggerSelection } from '../utils/haptics';
import SegmentedControl from '../components/SegmentedControl';
import ConfirmModal from '../components/ConfirmModal';
import type { MainTabParamList, RootStackParamList } from '../types/navigation';
import type { AppTheme } from '../types/theme';

type SettingsScreenProps = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Settings'>,
  StackScreenProps<RootStackParamList>
>;

type SettingsTab = 'backup' | 'theme';

interface ConfirmState {
  visible: boolean;
  action: 'restore' | 'signout' | null;
}

export default function SettingsScreen({ navigation }: SettingsScreenProps) {
  const { theme: activeTheme, currentThemeId, setThemeId, colorMode, setColorMode, presets } = useTheme();
  const { showToast } = useToast();
  const currentTheme = activeTheme || defaultTheme;
  const styles = useMemo(() => createStyles(currentTheme), [currentTheme]);
  const [activeTab, setActiveTab] = useState<SettingsTab>('backup'); // 'backup' | 'theme'
  const [loading, setLoading] = useState(false);
  const [userInfo, setUserInfo] = useState<GoogleDriveUser | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmState>({ visible: false, action: null });

  useEffect(() => {
    // 구글 로그인 초기화 및 현재 로그인 상태 확인
    GoogleDriveService.init();
    checkLoginStatus();
  }, []);

  const checkLoginStatus = async () => {
    try {
      const user = await GoogleDriveService.getCurrentUser();
      setUserInfo(user);
    } catch (e) {
      console.error('Failed to check user status:', e);
    }
  };

  const handleSignIn = async () => {
    try {
      setLoading(true);
      const user = await GoogleDriveService.signIn();
      setUserInfo(user);
      if (user) {
        showToast(`${user.name || user.email} 계정이 연결되었습니다.`, 'success');
      }
    } catch (error) {
      console.error(error);
      showToast('구글 계정 연결 중 오류가 발생했습니다.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = () => {
    setConfirmState({ visible: true, action: 'signout' });
  };

  const executeSignOut = async () => {
    setConfirmState({ visible: false, action: null });
    try {
      setLoading(true);
      await GoogleDriveService.signOut();
      setUserInfo(null);
      showToast('구글 계정 연결이 해제되었습니다.', 'info');
    } catch (e) {
      console.error(e);
      showToast('연결 해제 중 오류가 발생했습니다.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleBackup = async () => {
    try {
      setLoading(true);

      // 1. 모든 데이터 추출
      const allDataString = await Database.exportAllData();

      // 2. 구글 드라이브에 업로드
      await GoogleDriveService.uploadBackup(allDataString);

      // 3. 마지막 백업 성공 일시 로컬 저장
      await Database.setLastBackupTime(new Date().toISOString());

      // 성공 후 로그인 사용자 정보 갱신
      await checkLoginStatus();

      showToast('구글 드라이브에 데이터가 성공적으로 백업되었습니다.', 'success');
    } catch (error) {
      console.error(error);
      showToast('백업에 실패했습니다. 구글 계정 연결을 확인해 주세요.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = () => {
    setConfirmState({ visible: true, action: 'restore' });
  };

  const executeRestore = async () => {
    setConfirmState({ visible: false, action: null });
    try {
      setLoading(true);

      // 1. 구글 드라이브에서 데이터 다운로드
      const backupData = await GoogleDriveService.downloadBackup();

      // 2. 로컬 DB에 덮어쓰기
      await Database.importAllData(backupData);

      await checkLoginStatus();

      showToast('데이터가 성공적으로 복원되었습니다.', 'success');
    } catch (error) {
      console.error(error);
      showToast('복원 중 오류가 발생했습니다. 백업 파일을 확인해 주세요.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const currentPreset = presets.find((p) => p.id === currentThemeId) || presets[0];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* 상단 서브 탭 (세그먼트 컨트롤) */}
      <SegmentedControl
        style={styles.segmentContainer}
        value={activeTab}
        onChange={setActiveTab}
        options={[
          { value: 'backup', label: '계정 및 백업', icon: 'database' },
          { value: 'theme', label: '화면 테마', icon: 'droplet' },
        ]}
      />

      {/* 탭 1: 구글 계정 연결 / 데이터 백업 및 복원 */}
      {activeTab === 'backup' && (
        <View>
          {/* 1. 구글 계정 연결 카드 */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Feather name="user" size={18} color={currentTheme.colors.primary} style={styles.cardHeaderIcon} />
              <Text style={styles.cardTitle}>구글 계정 연결</Text>
            </View>

            {userInfo ? (
              <View style={styles.accountContainer}>
                <View style={styles.userInfoRow}>
                  {userInfo.photo ? (
                    <Image source={{ uri: userInfo.photo }} style={styles.avatar} />
                  ) : (
                    <View style={styles.avatarFallback}>
                      <Feather name="user" size={20} color={currentTheme.colors.primary} />
                    </View>
                  )}
                  <View style={styles.userDetails}>
                    <Text style={styles.userName}>{userInfo.name || '구글 사용자'}</Text>
                    <Text style={styles.userEmail}>{userInfo.email}</Text>
                  </View>
                </View>
                <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut} disabled={loading}>
                  <Feather name="log-out" size={14} color={currentTheme.colors.error} style={styles.btnIconSmall} />
                  <Text style={styles.signOutText}>연결 해제</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.noAccountContainer}>
                <Text style={styles.noAccountText}>
                  개인 구글 드라이브에 안전하게 데이터를 백업 및 복원하려면 구글 계정을 연결해 주세요.
                </Text>
                <TouchableOpacity style={styles.connectButton} onPress={handleSignIn} disabled={loading}>
                  <Feather name="log-in" size={18} color={currentTheme.colors.onPrimary} style={styles.btnIcon} />
                  <Text style={styles.connectButtonText}>구글 계정 연결하기</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* 2. 데이터 백업 및 복원 카드 */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Feather name="database" size={18} color={currentTheme.colors.primary} style={styles.cardHeaderIcon} />
              <Text style={styles.cardTitle}>데이터 백업 및 복원</Text>
            </View>
            <Text style={styles.cardDescription}>
              연결된 본인의 구글 드라이브 전용 공간에 앱 데이터를 안전하게 보관하거나 기기로 복원합니다.
            </Text>

            <View style={styles.buttonContainer}>
              <TouchableOpacity style={styles.backupButton} onPress={handleBackup} disabled={loading}>
                <Feather name="upload-cloud" size={18} color={currentTheme.colors.onPrimary} style={styles.btnIcon} />
                <Text style={styles.buttonText}>구글 드라이브에 백업</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.restoreButton} onPress={handleRestore} disabled={loading}>
                <Feather name="download-cloud" size={18} color={currentTheme.colors.onPrimary} style={styles.btnIcon} />
                <Text style={styles.buttonText}>구글 드라이브에서 복원</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* 탭 2: 화면 테마 설정 */}
      {activeTab === 'theme' && (
        <View>
          {/* 외관 모드 (시스템 / 라이트 / 다크) 선택 카드 */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Feather
                name={currentTheme.isDark ? 'moon' : 'sun'}
                size={18}
                color={currentTheme.colors.primary}
                style={styles.cardHeaderIcon}
              />
              <Text style={styles.cardTitle}>화면 외관 모드</Text>
            </View>
            <Text style={styles.cardDescription}>
              기기 시스템 설정에 맞추거나 라이트 · 다크 모드를 직접 고정할 수 있습니다.
            </Text>
            <SegmentedControl
              value={colorMode}
              onChange={setColorMode}
              options={[
                { value: 'system', label: '시스템 설정', icon: 'smartphone' },
                { value: 'light', label: '라이트', icon: 'sun' },
                { value: 'dark', label: '다크', icon: 'moon' },
              ]}
            />
          </View>

          {/* 현재 테마 미리보기 카드 */}
          <View style={[styles.previewCard, { borderColor: currentTheme.colors.primary }]}>
            <View style={styles.previewHeader}>
              <View style={[styles.previewBadge, { backgroundColor: currentTheme.colors.primary }]}>
                <Feather name="check" size={12} color={currentTheme.colors.onPrimary} />
                <Text style={[styles.previewBadgeText, { color: currentTheme.colors.onPrimary }]}>현재 적용 테마</Text>
              </View>
              <Text style={[styles.previewThemeName, { color: currentTheme.colors.primary }]}>
                {currentPreset.name}
              </Text>
            </View>
            <Text style={styles.previewDesc}>
              {currentPreset.description}
            </Text>
            <View style={styles.previewPaletteRow}>
              <View style={[styles.paletteSample, { backgroundColor: currentTheme.colors.primary }]}>
                <Text style={[styles.paletteSampleText, { color: currentTheme.colors.onPrimary }]}>메인</Text>
              </View>
              <View style={[styles.paletteSample, { backgroundColor: currentTheme.colors.primaryDark }]}>
                <Text style={[styles.paletteSampleText, { color: currentTheme.colors.onPrimary }]}>강조</Text>
              </View>
              <View style={[styles.paletteSample, { backgroundColor: currentTheme.colors.secondaryContainer }]}>
                <Text style={[styles.paletteSampleText, { color: currentTheme.colors.onSecondaryContainer }]}>보조</Text>
              </View>
              <View
                style={[
                  styles.paletteSample,
                  styles.paletteSampleBg,
                  { backgroundColor: currentTheme.colors.surfaceVariant, borderColor: currentTheme.colors.outline },
                ]}
              >
                <Text style={[styles.paletteSampleText, { color: currentTheme.colors.textSecondary }]}>배경</Text>
              </View>
            </View>
          </View>

          {/* 테마 프리셋 선택 목록 카드 */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Feather name="droplet" size={18} color={currentTheme.colors.primary} style={styles.cardHeaderIcon} />
              <Text style={styles.cardTitle}>테마 색상 팔레트 선택</Text>
            </View>
            <Text style={styles.cardDescription}>
              원하는 색상 테마를 터치하면 상단바, 하단 탭 메뉴 및 앱 전체 화면에 즉시 실시간으로 적용됩니다.
            </Text>

            <View style={styles.themeGrid}>
              {presets.map((preset) => {
                const isSelected = currentThemeId === preset.id;
                const swatchPrimary = currentTheme.isDark ? preset.dark.primary : preset.primary;
                const swatchLight = currentTheme.isDark ? preset.dark.primaryLight : preset.primaryLight;
                return (
                  <TouchableOpacity
                    key={preset.id}
                    style={[
                      styles.themeOptionCard,
                      isSelected && [
                        styles.themeOptionCardSelected,
                        {
                          borderColor: swatchPrimary,
                          backgroundColor: swatchLight + '55',
                        },
                      ],
                    ]}
                    onPress={() => {
                      triggerSelection();
                      setThemeId(preset.id);
                    }}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.themeColorChip, { backgroundColor: swatchPrimary }]} />
                    <View style={styles.themeInfo}>
                      <View style={styles.themeTitleRow}>
                        <Text
                          style={[
                            styles.themeName,
                            isSelected && [styles.themeNameSelected, { color: swatchPrimary }],
                          ]}
                        >
                          {preset.name}
                        </Text>
                        {isSelected && (
                          <Feather name="check" size={16} color={swatchPrimary} style={styles.themeCheckIcon} />
                        )}
                      </View>
                      <Text style={styles.themeSubtitle}>
                        {preset.subtitle} • {preset.description}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>
      )}

      {/* 공용 하단 섹션: 도움말 및 앱 정보 */}
      <View style={[styles.card, styles.aboutSectionCard]}>
        <View style={styles.cardHeader}>
          <Feather name="info" size={18} color={currentTheme.colors.primary} style={styles.cardHeaderIcon} />
          <Text style={styles.cardTitle}>도움말 및 앱 정보</Text>
        </View>
        <Text style={styles.cardDescription}>
          앱의 주요 기능 사용법, 팁, 만든 사람(개발자) 정보 및 자주 묻는 질문을 확인합니다.
        </Text>

        <TouchableOpacity
          style={styles.helpButton}
          onPress={() => navigation.navigate('Help')}
          disabled={loading}
          accessibilityRole="button"
          accessibilityLabel="사용법 및 만든 사람 보기"
        >
          <Feather name="book-open" size={18} color={currentTheme.colors.primary} style={styles.cardHeaderIcon} />
          <Text style={styles.helpButtonText}>사용법 및 만든 사람 보기</Text>
          <Feather name="chevron-right" size={18} color={currentTheme.colors.primary} />
        </TouchableOpacity>
      </View>

      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={currentTheme.colors.primary} />
          <Text style={styles.loadingText}>처리 중입니다...</Text>
        </View>
      )}

      <ConfirmModal
        visible={confirmState.visible}
        title={confirmState.action === 'restore' ? '데이터 복원' : '구글 계정 연결 해제'}
        message={
          confirmState.action === 'restore'
            ? '구글 드라이브의 백업 데이터로 현재 기기의 데이터를 덮어씁니다. 계속하시겠습니까?'
            : '구글 계정 연결을 해제하시겠습니까?'
        }
        confirmText={confirmState.action === 'restore' ? '복원하기' : '연결 해제'}
        cancelText="취소"
        isDestructive={true}
        onConfirm={confirmState.action === 'restore' ? executeRestore : executeSignOut}
        onCancel={() => setConfirmState({ visible: false, action: null })}
      />
    </ScrollView>
  );
}

const createStyles = (theme: AppTheme) => StyleSheet.create({
  segmentContainer: {
    marginBottom: 18,
  },
  aboutSectionCard: {
    marginTop: 4,
  },

  previewCard: {
    backgroundColor: theme.colors.cardBg,
    borderRadius: theme.roundness,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1.5,
    shadowColor: theme.colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  previewBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  previewBadgeText: {
    fontSize: 11,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  previewThemeName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  previewDesc: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    marginBottom: 14,
    lineHeight: 18,
  },
  previewPaletteRow: {
    flexDirection: 'row',
    gap: 8,
  },
  paletteSample: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paletteSampleText: {
    fontSize: 11.5,
    fontWeight: 'bold',
  },
  paletteSampleBg: {
    borderWidth: 1,
  },

  themeGrid: {
    gap: 10,
  },
  themeOptionCardSelected: {
    borderWidth: 2,
  },
  themeNameSelected: {
    fontWeight: 'bold',
  },
  themeCheckIcon: {
    marginLeft: 6,
  },
  themeOptionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: theme.roundness,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    backgroundColor: theme.colors.cardBgTint,
  },
  themeColorChip: {
    width: 28,
    height: 28,
    borderRadius: 14,
    marginRight: 12,
  },
  themeInfo: {
    flex: 1,
  },
  themeTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  themeName: {
    fontSize: 14,
    color: theme.colors.textPrimary,
    fontWeight: '600',
  },
  themeSubtitle: {
    fontSize: 11.5,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },

  container: {
    flex: 1,
    backgroundColor: theme.colors.surfaceVariant,
  },
  scrollContent: {
    padding: theme.spacing.lg,
    paddingBottom: 40,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    color: theme.colors.textPrimary,
  },
  card: {
    backgroundColor: theme.colors.cardBg,
    borderRadius: theme.roundness,
    padding: theme.spacing.lg,
    marginBottom: 16,
    shadowColor: theme.colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.textPrimary,
  },
  cardDescription: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    marginBottom: 16,
    lineHeight: 18,
  },
  accountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.cardBgTint,
    padding: 12,
    borderRadius: theme.roundness,
    borderWidth: 1,
    borderColor: theme.colors.outline,
  },
  userInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    marginRight: 12,
  },
  avatarFallback: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: theme.colors.secondaryContainer,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.textPrimary,
  },
  userEmail: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: theme.colors.errorSubtleBg,
  },
  signOutText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: theme.colors.error,
  },
  noAccountContainer: {
    backgroundColor: theme.colors.cardBgTint,
    padding: 14,
    borderRadius: theme.roundness,
    alignItems: 'center',
  },
  noAccountText: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: 18,
  },
  connectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: theme.roundness,
    width: '100%',
  },
  connectButtonText: {
    color: theme.colors.onPrimary,
    fontSize: 14,
    fontWeight: 'bold',
  },
  buttonContainer: {
    gap: 12,
  },
  backupButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary,
    padding: 14,
    borderRadius: theme.roundness,
  },
  restoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.emerald,
    padding: 14,
    borderRadius: theme.roundness,
  },
  helpButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.inputBg,
    padding: 14,
    borderRadius: theme.roundness,
    borderWidth: 1,
    borderColor: theme.colors.outline,
  },
  helpButtonText: {
    flex: 1,
    color: theme.colors.primary,
    fontSize: 14,
    fontWeight: 'bold',
  },
  buttonText: {
    color: theme.colors.onPrimary,
    fontSize: 15,
    fontWeight: '600',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: theme.colors.loadingOverlayBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 15,
    color: theme.colors.textPrimary,
  },
  cardHeaderIcon: {
    marginRight: 8,
  },
  btnIcon: {
    marginRight: 8,
  },
  btnIconSmall: {
    marginRight: 4,
  },
});
