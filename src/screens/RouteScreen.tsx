import React, { useMemo, useRef, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MapView, { Marker, Region } from 'react-native-maps';
import FontAwesome from '@expo/vector-icons/FontAwesome';

import BrandHeader from '@/src/components/BrandHeader';
import MessageModal from '@/src/components/MessageModal';
import { demoStops } from '@/src/data/demoStops';
import { DemoStop } from '@/src/types/demoTypes';
import { diamondbackTheme } from '@/src/theme/diamondbackTheme';

const priorityColors: Record<DemoStop['priority'], string> = {
  Critical: '#C53030',
  High: diamondbackTheme.colors.accent,
  Normal: diamondbackTheme.colors.primary,
};

const driverLocation = {
  lat: 33.334,
  lng: -111.68,
};

const haversineDistanceKm = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371; // km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const calculateRouteSummary = (
  stopsInput: DemoStop[]
): { totalDistanceKm: number; totalTimeMinutes: number } => {
  if (stopsInput.length === 0) {
    return { totalDistanceKm: 0, totalTimeMinutes: 0 };
  }

  let totalKm = 0;
  for (let i = 0; i < stopsInput.length - 1; i += 1) {
    const current = stopsInput[i];
    const next = stopsInput[i + 1];
    totalKm += haversineDistanceKm(current.lat, current.lng, next.lat, next.lng);
  }

  const avgSpeedKmh = 64; // ~40 mph
  const totalTimeHours = totalKm / avgSpeedKmh;
  const totalTimeMinutes = totalTimeHours * 60;

  return { totalDistanceKm: totalKm, totalTimeMinutes };
};

const RouteScreen = () => {
  const [stops, setStops] = useState<DemoStop[]>(() =>
    [...demoStops].sort((a, b) => b.tankLevelPercent - a.tankLevelPercent)
  );
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizationExplanation, setOptimizationExplanation] = useState<string | null>(null);
  const mapRef = useRef<MapView | null>(null);
  const driverMarkerRef = useRef<Marker | null>(null);
  const [isMessageModalVisible, setIsMessageModalVisible] = useState(false);
  const [messageTarget, setMessageTarget] = useState<
    { type: 'driver' } | { type: 'customer'; name: string } | null
  >(null);
  const [isNotesModalVisible, setIsNotesModalVisible] = useState(false);
  const [notesTarget, setNotesTarget] = useState<{ id: number; name: string; notes?: string } | null>(null);

  const initialRegion: Region = {
    latitude: driverLocation.lat,
    longitude: driverLocation.lng,
    latitudeDelta: 0.25,
    longitudeDelta: 0.25,
  };

  const { totalDistanceKm, totalTimeMinutes } = useMemo(
    () => calculateRouteSummary(stops),
    [stops]
  );

  const handleOptimizeRoute = async () => {
    if (isOptimizing) return;
    setIsOptimizing(true);

    try {
      // Replace <MY_LOCAL_IP> with your machine's IP so Expo Go can reach the backend.
      const response = await fetch('http://<MY_LOCAL_IP>:4000/optimize-route', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ stops }),
      });

      if (!response.ok) {
        throw new Error(`Optimize route failed with status ${response.status}`);
      }

      const data: { stops: DemoStop[]; explanation?: string } = await response.json();
      if (Array.isArray(data.stops)) {
        setStops(data.stops);
      }
      setOptimizationExplanation(data.explanation ?? null);
    } catch (error) {
      console.warn('Optimize route failed', error);
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleCenterOnDriver = () => {
    const region: Region = {
      latitude: driverLocation.lat,
      longitude: driverLocation.lng,
      latitudeDelta: 0.2,
      longitudeDelta: 0.2,
    };
    mapRef.current?.animateToRegion(region, 350);
    driverMarkerRef.current?.showCallout?.();
  };

  const openDriverMessage = () => {
    setMessageTarget({ type: 'driver' });
    setIsMessageModalVisible(true);
  };

  const openCustomerMessage = (name: string) => {
    setMessageTarget({ type: 'customer', name });
    setIsMessageModalVisible(true);
  };

  const handleSendMessage = (message: string) => {
    if (!messageTarget) return;
    if (messageTarget.type === 'driver') {
      console.log('Message to driver:', message);
    } else {
      console.log('Message to customer', messageTarget.name, message);
    }
    Alert.alert('Sent', 'Demo only - no real message sent.');
  };

  const openNotesEditor = (stop: DemoStop) => {
    setNotesTarget({ id: stop.id, name: stop.customerName, notes: stop.notes });
    setIsNotesModalVisible(true);
  };

  const handleSaveNotes = (message: string) => {
    if (!notesTarget) return;
    setStops((prev) =>
      prev.map((s) => (s.id === notesTarget.id ? { ...s, notes: message } : s))
    );
  };

  const renderStop = ({ item, index }: { item: DemoStop; index: number }) => {
    const stopOrder = index + 1;
    const totalStops = stops.length;
    const tankPercent = Math.max(0, Math.min(100, item.tankLevelPercent));
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.customer}>{item.customerName}</Text>
          <View style={styles.orderBadge}>
            <Text style={styles.orderBadgeLabel}>Stop</Text>
            <Text style={styles.orderBadgeValue}>
              {stopOrder}
              <Text style={styles.orderBadgeTotal}>/{totalStops}</Text>
            </Text>
          </View>
        </View>
        <Text style={styles.address}>{item.addressLine}</Text>
        <Text style={styles.cityState}>{`${item.city}, ${item.state}`}</Text>
        {item.deliveryGallons ? (
          <View style={styles.deliveryRow}>
            <Text style={styles.deliveryLabel}>Delivery</Text>
            <Text style={styles.deliveryValue}>{item.deliveryGallons} gal</Text>
          </View>
        ) : null}
        <View style={styles.tankRow}>
          <Text style={styles.tankLabel}>Tank</Text>
          <View style={styles.tankBarOuter}>
            <View
              style={[
                styles.tankBarInner,
                {
                  width: `${tankPercent}%`,
                  backgroundColor: priorityColors[item.priority],
                },
              ]}
            />
          </View>
          <Text style={styles.tankValue}>{tankPercent}%</Text>
        </View>
        {item.notes ? (
          <Text style={styles.notesPreview} numberOfLines={1}>
            Notes: {item.notes}
          </Text>
        ) : null}
        <View style={styles.cardActionsRow}>
          <TouchableOpacity
            style={styles.messageCustomerButton}
            onPress={() => openCustomerMessage(item.customerName)}
          >
            <Text style={styles.messageCustomerText}>Message Customer</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.notesButton}
            onPress={() => openNotesEditor(item)}
          >
            <Text style={styles.notesButtonText}>View Notes</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const keyExtractor = (item: DemoStop) => item.id.toString();

  const listHeader = (
    <View>
      <BrandHeader />
      <Text style={styles.title}>Today&apos;s Route</Text>
      {optimizationExplanation ? (
        <Text style={styles.explanation}>{optimizationExplanation}</Text>
      ) : null}
      <View style={styles.mapContainer}>
        <MapView
          ref={mapRef}
          style={styles.map}
          initialRegion={initialRegion}
          showsUserLocation={false}
          showsCompass={false}
        >
          <Marker
            ref={driverMarkerRef}
            coordinate={{ latitude: driverLocation.lat, longitude: driverLocation.lng }}
            title="Driver"
            anchor={{ x: 0.5, y: 0.5 }}
          >
            <View style={styles.driverMarker}>
              <View style={styles.driverMarkerIconWrapper}>
                <FontAwesome name="truck" size={16} color="#fff" />
              </View>
              <Text style={styles.driverMarkerLabel}>Driver</Text>
            </View>
          </Marker>
          {stops.map((stop) => (
            <Marker
              key={stop.id}
              coordinate={{ latitude: stop.lat, longitude: stop.lng }}
              title={stop.customerName}
              pinColor={priorityColors[stop.priority]}
            />
          ))}
        </MapView>
      </View>
      <TouchableOpacity style={styles.findDriverButton} onPress={handleCenterOnDriver}>
        <Text style={styles.findDriverText}>Find Driver</Text>
      </TouchableOpacity>
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Route Summary</Text>
        <Text style={styles.summaryText}>
          Approx. Distance: {((totalDistanceKm || 0) * 0.621371).toFixed(1)} mi
        </Text>
        <Text style={styles.summaryText}>
          Approx. Drive Time: {Math.round(totalTimeMinutes || 0)} min
        </Text>
        <Text style={styles.summaryNote}>Demo estimates only</Text>
      </View>
      <TouchableOpacity style={styles.messageDriverButton} onPress={openDriverMessage}>
        <Text style={styles.messageDriverText}>Message Driver</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.optimizeButton, isOptimizing && styles.optimizeButtonDisabled]}
        onPress={handleOptimizeRoute}
        disabled={isOptimizing}
      >
        <Text style={styles.optimizeButtonText}>
          {isOptimizing ? 'Optimizing.' : 'Optimize Route with AI'}
        </Text>
      </TouchableOpacity>
      {isOptimizing && <Text style={styles.optimizingText}>Reordering stops.</Text>}
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={stops}
        keyExtractor={keyExtractor}
        renderItem={renderStop}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={listHeader}
      />
      <MessageModal
        visible={isMessageModalVisible}
        onClose={() => setIsMessageModalVisible(false)}
        onSend={handleSendMessage}
        title={messageTarget?.type === 'customer' ? 'Message Customer' : 'Message Driver'}
        subtitle={
          messageTarget?.type === 'customer'
            ? messageTarget.name
            : 'This is a demo message UI only.'
        }
      />
      <MessageModal
        visible={isNotesModalVisible}
        onClose={() => setIsNotesModalVisible(false)}
        onSend={(text) => {
          handleSaveNotes(text);
          setIsNotesModalVisible(false);
        }}
        title="Edit Notes"
        subtitle={notesTarget?.name ?? ''}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: diamondbackTheme.colors.background,
    padding: diamondbackTheme.spacing.lg,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: diamondbackTheme.spacing.sm,
    color: diamondbackTheme.colors.textPrimary,
  },
  explanation: {
    fontSize: 13,
    color: diamondbackTheme.colors.textSecondary,
    marginBottom: diamondbackTheme.spacing.sm,
  },
  mapContainer: {
    height: 260,
    borderRadius: diamondbackTheme.radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: diamondbackTheme.colors.border,
    marginBottom: diamondbackTheme.spacing.sm,
  },
  map: {
    flex: 1,
  },
  driverMarker: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: diamondbackTheme.colors.primary,
    borderRadius: diamondbackTheme.radius.md,
    paddingHorizontal: diamondbackTheme.spacing.sm,
    paddingVertical: diamondbackTheme.spacing.xs,
    borderWidth: 1,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3,
  },
  driverMarkerIconWrapper: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: diamondbackTheme.colors.accent,
    marginRight: diamondbackTheme.spacing.xs,
    borderWidth: 1,
    borderColor: '#fff',
  },
  driverMarkerLabel: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 12,
  },
  findDriverButton: {
    alignSelf: 'flex-start',
    paddingVertical: diamondbackTheme.spacing.xs,
    paddingHorizontal: diamondbackTheme.spacing.md,
    borderRadius: diamondbackTheme.radius.md,
    borderWidth: 1,
    borderColor: diamondbackTheme.colors.primary,
    backgroundColor: '#fff',
    marginBottom: diamondbackTheme.spacing.md,
  },
  findDriverText: {
    color: diamondbackTheme.colors.primary,
    fontWeight: '700',
  },
  summaryCard: {
    backgroundColor: diamondbackTheme.colors.cardBackground,
    borderRadius: diamondbackTheme.radius.lg,
    padding: diamondbackTheme.spacing.lg,
    borderWidth: 1,
    borderColor: diamondbackTheme.colors.border,
    marginBottom: diamondbackTheme.spacing.md,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: diamondbackTheme.colors.textPrimary,
    marginBottom: diamondbackTheme.spacing.xs,
  },
  summaryText: {
    fontSize: 14,
    color: diamondbackTheme.colors.textPrimary,
  },
  summaryNote: {
    marginTop: diamondbackTheme.spacing.xs,
    fontSize: 12,
    color: diamondbackTheme.colors.textSecondary,
  },
  messageDriverButton: {
    alignSelf: 'flex-start',
    paddingVertical: diamondbackTheme.spacing.xs,
    paddingHorizontal: diamondbackTheme.spacing.md,
    borderRadius: diamondbackTheme.radius.md,
    borderWidth: 1,
    borderColor: diamondbackTheme.colors.primary,
    backgroundColor: '#fff',
    marginBottom: diamondbackTheme.spacing.md,
  },
  messageDriverText: {
    color: diamondbackTheme.colors.primary,
    fontWeight: '700',
  },
  optimizeButton: {
    backgroundColor: diamondbackTheme.colors.primary,
    paddingVertical: diamondbackTheme.spacing.sm + 4,
    borderRadius: diamondbackTheme.radius.md,
    alignItems: 'center',
    marginBottom: diamondbackTheme.spacing.sm,
  },
  optimizeButtonDisabled: {
    opacity: 0.6,
  },
  optimizeButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  optimizingText: {
    marginBottom: diamondbackTheme.spacing.sm,
    color: diamondbackTheme.colors.textSecondary,
    fontSize: 13,
  },
  listContent: {
    paddingTop: diamondbackTheme.spacing.xs,
    paddingBottom: diamondbackTheme.spacing.lg,
  },
  card: {
    backgroundColor: diamondbackTheme.colors.cardBackground,
    borderRadius: diamondbackTheme.radius.lg,
    padding: diamondbackTheme.spacing.lg,
    borderWidth: 1,
    borderColor: diamondbackTheme.colors.border,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: diamondbackTheme.spacing.sm,
  },
  orderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: diamondbackTheme.colors.primary,
    paddingHorizontal: diamondbackTheme.spacing.sm,
    paddingVertical: diamondbackTheme.spacing.xs,
    borderRadius: diamondbackTheme.radius.sm,
    borderWidth: 1,
    borderColor: diamondbackTheme.colors.border,
    gap: diamondbackTheme.spacing.xs,
  },
  orderBadgeLabel: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  orderBadgeValue: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '800',
  },
  orderBadgeTotal: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 2,
  },
  deliveryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: diamondbackTheme.spacing.xs,
    gap: diamondbackTheme.spacing.xs,
  },
  deliveryLabel: {
    color: diamondbackTheme.colors.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  deliveryValue: {
    color: diamondbackTheme.colors.textPrimary,
    fontSize: 13,
    fontWeight: '800',
  },
  customer: {
    fontSize: 18,
    fontWeight: '700',
    flex: 1,
    marginRight: diamondbackTheme.spacing.md,
    color: diamondbackTheme.colors.textPrimary,
  },
  address: {
    fontSize: 14,
    color: diamondbackTheme.colors.textPrimary,
  },
  cityState: {
    fontSize: 14,
    color: diamondbackTheme.colors.textSecondary,
    marginBottom: diamondbackTheme.spacing.sm,
  },
  tankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: diamondbackTheme.spacing.sm,
  },
  tankLabel: {
    fontSize: 13,
    color: diamondbackTheme.colors.textSecondary,
    marginRight: diamondbackTheme.spacing.sm,
  },
  tankBarOuter: {
    flex: 1,
    height: 12,
    borderRadius: diamondbackTheme.radius.sm,
    backgroundColor: diamondbackTheme.colors.border,
    overflow: 'hidden',
  },
  tankBarInner: {
    height: '100%',
    borderRadius: diamondbackTheme.radius.sm,
  },
  tankValue: {
    marginLeft: diamondbackTheme.spacing.sm,
    fontWeight: '700',
    color: diamondbackTheme.colors.textPrimary,
    fontSize: 13,
  },
  notesPreview: {
    marginTop: diamondbackTheme.spacing.xs,
    color: diamondbackTheme.colors.textSecondary,
    fontSize: 13,
  },
  cardActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: diamondbackTheme.spacing.sm,
    marginTop: diamondbackTheme.spacing.sm,
  },
  messageCustomerButton: {
    alignSelf: 'flex-start',
    paddingVertical: diamondbackTheme.spacing.xs,
    paddingHorizontal: diamondbackTheme.spacing.md,
    borderRadius: diamondbackTheme.radius.md,
    borderWidth: 1,
    borderColor: diamondbackTheme.colors.primary,
    backgroundColor: '#fff',
  },
  messageCustomerText: {
    color: diamondbackTheme.colors.primary,
    fontWeight: '700',
    fontSize: 13,
  },
  notesButton: {
    alignSelf: 'flex-start',
    paddingVertical: diamondbackTheme.spacing.xs,
    paddingHorizontal: diamondbackTheme.spacing.md,
    borderRadius: diamondbackTheme.radius.md,
    borderWidth: 1,
    borderColor: diamondbackTheme.colors.border,
    backgroundColor: '#fff',
  },
  notesButtonText: {
    color: diamondbackTheme.colors.textPrimary,
    fontWeight: '700',
    fontSize: 13,
  },
  separator: {
    height: diamondbackTheme.spacing.md,
  },
});

export default RouteScreen;
