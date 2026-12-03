import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Platform,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';

import StatusBanner from '../components/StatusBanner';
import VagaCard from '../components/VagaCard';
import MapaPreviewCard from '../components/MapaPreviewCard';
import { calcularDistanciaMetros, formatarDistancia } from '../utils/distancia';
import { tocarSomNotificacao } from '../utils/somAlerta';

const SUGESTOES_RAPIDAS = [
  'Subsolo G1',
  'Setor Azul',
  'Zona Azul',
  'Shopping',
  'Portaria',
];

export default function VagaAtualScreen({
  navigation,
  vagaAtual,
  onSalvarVaga,
  totalHistorico = 0,
}) {
  const [referencia, setReferencia] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [mensagemStatus, setMensagemStatus] = useState('');
  const [tipoMensagem, setTipoMensagem] = useState('info');
  const [distanciaCarro, setDistanciaCarro] = useState(null);

  // Estados de notificação e contagem regressiva ao vivo
  const [notificacaoId, setNotificacaoId] = useState(null);
  const [tempoSelecionado, setTempoSelecionado] = useState(null);
  const [segundosRestantes, setSegundosRestantes] = useState(0);
  const [alertaDisparado, setAlertaDisparado] = useState(false);

  const intervaloRef = useRef(null);
  const vagaRef = useRef(vagaAtual);
  vagaRef.current = vagaAtual;

  const limparCronometro = () => {
    if (intervaloRef.current) {
      clearInterval(intervaloRef.current);
      intervaloRef.current = null;
    }
  };

  useEffect(() => {
    return () => limparCronometro();
  }, []);

  const exibirFeedback = (texto, tipo = 'info') => {
    setMensagemStatus(texto);
    setTipoMensagem(tipo);
  };

  const formatarCronometro = (totalSegundos) => {
    const mins = Math.floor(totalSegundos / 60);
    const secs = totalSegundos % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const iniciarContagemVisual = (segundos, dispararNotificacaoWeb) => {
    limparCronometro();
    setAlertaDisparado(false);
    setSegundosRestantes(segundos);

    intervaloRef.current = setInterval(() => {
      setSegundosRestantes((anterior) => {
        if (anterior <= 1) {
          limparCronometro();
          setTempoSelecionado(null);
          setNotificacaoId(null);
          setAlertaDisparado(true);

          if (Platform.OS === 'web') {
            tocarSomNotificacao();
            if (
              dispararNotificacaoWeb &&
              typeof window !== 'undefined' &&
              'Notification' in window &&
              window.Notification.permission === 'granted'
            ) {
              try {
                new window.Notification('Tempo do estacionamento!', {
                  body: `Verifique seu veículo em: ${
                    vagaRef.current?.referencia || 'sua vaga'
                  }.`,
                });
              } catch (e) {
                // Fallback visual já está ativo
              }
            }
          }
          return 0;
        }
        return anterior - 1;
      });
    }, 1000);
  };

  // 1. Captura a localização atual via GPS e salva a vaga
  const registrarEstacionamento = async () => {
    setCarregando(true);
    setMensagemStatus('');
    setDistanciaCarro(null);
    setAlertaDisparado(false);

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        exibirFeedback(
          'Permissão de localização negada. Ative o GPS nas configurações do aparelho ou navegador para marcar sua vaga.',
          'erro'
        );
        setCarregando(false);
        return;
      }

      const posicao = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const novaVaga = {
        id: Date.now().toString(),
        referencia: referencia.trim() || 'Vaga Estacionada',
        latitude: posicao.coords.latitude,
        longitude: posicao.coords.longitude,
        dataHora: new Date().toLocaleString('pt-BR'),
      };

      onSalvarVaga(novaVaga);
      setReferencia('');
      exibirFeedback('Localização salva e marcada no Google Maps!', 'sucesso');
    } catch (error) {
      exibirFeedback(
        'Não foi possível obter o GPS agora. Verifique se a localização está ativada.',
        'erro'
      );
    } finally {
      setCarregando(false);
    }
  };

  // 2. Agenda notificação local (Web Notification API no navegador + expo-notifications no celular)
  const agendarLembrete = async (segundos, rotuloTempo) => {
    if (!vagaAtual) {
      exibirFeedback('Salve uma vaga primeiro antes de agendar o alerta.', 'erro');
      return;
    }

    // MODO WEB
    if (Platform.OS === 'web') {
      if (typeof window === 'undefined' || !('Notification' in window)) {
        setTempoSelecionado(rotuloTempo);
        iniciarContagemVisual(segundos, false);
        exibirFeedback(
          `Alerta visual e sonoro agendado para ${rotuloTempo}.`,
          'sucesso'
        );
        return;
      }

      let permissao = window.Notification.permission;
      if (permissao === 'default') {
        try {
          permissao = await window.Notification.requestPermission();
        } catch (e) {
          permissao = 'denied';
        }
      }

      const emIframe = window.self !== window.top;
      setTempoSelecionado(rotuloTempo);

      if (permissao === 'granted') {
        iniciarContagemVisual(segundos, true);
        exibirFeedback(
          `Notificação do navegador e alerta sonoro programados para ${rotuloTempo}!`,
          'sucesso'
        );
      } else if (emIframe) {
        iniciarContagemVisual(segundos, false);
        exibirFeedback(
          `Contagem de ${rotuloTempo} iniciada com alerta sonoro e visual! (Nota: o navegador bloqueia pop-ups dentro da janela embutida do Snack; para pop-up nativo, abra a prévia em nova aba).`,
          'info'
        );
      } else {
        iniciarContagemVisual(segundos, false);
        exibirFeedback(
          'Permissão de pop-up negada no navegador. O alerta visual e sonoro na tela continua ativo.',
          'erro'
        );
      }
      return;
    }

    // MODO MOBILE (Expo Go)
    try {
      const { status } = await Notifications.requestPermissionsAsync();

      if (status !== 'granted') {
        exibirFeedback(
          'Permissão de notificações negada. Ative as notificações do Expo Go para receber alertas de tempo.',
          'erro'
        );
        return;
      }

      if (notificacaoId) {
        await Notifications.cancelScheduledNotificationAsync(notificacaoId);
      }

      const tipoGatilho =
        Notifications.SchedulableTriggerInputTypes?.TIME_INTERVAL || 'timeInterval';

      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Tempo do estacionamento!',
          body: `Verifique seu veículo em: ${vagaAtual.referencia}.`,
        },
        trigger: {
          type: tipoGatilho,
          seconds: segundos,
          channelId: Platform.OS === 'android' ? 'default' : undefined,
        },
      });

      setNotificacaoId(id);
      setTempoSelecionado(rotuloTempo);
      iniciarContagemVisual(segundos, false);
      exibirFeedback(`Notificação agendada para disparar em ${rotuloTempo}.`, 'sucesso');
    } catch (error) {
      exibirFeedback(
        'Não foi possível agendar a notificação neste dispositivo.',
        'erro'
      );
    }
  };

  const cancelarLembrete = async () => {
    limparCronometro();
    if (notificacaoId && Platform.OS !== 'web') {
      await Notifications.cancelScheduledNotificationAsync(notificacaoId);
    }
    setNotificacaoId(null);
    setTempoSelecionado(null);
    setSegundosRestantes(0);
    setAlertaDisparado(false);
    exibirFeedback('Lembrete cancelado.', 'info');
  };

  // 3. Calcula a distância atual até a vaga salva
  const verificarDistancia = async () => {
    if (!vagaAtual) return;
    setCarregando(true);

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        exibirFeedback(
          'Permissão de localização negada. Não é possível calcular a distância até o veículo.',
          'erro'
        );
        setCarregando(false);
        return;
      }

      const atual = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const metros = calcularDistanciaMetros(
        atual.coords.latitude,
        atual.coords.longitude,
        vagaAtual.latitude,
        vagaAtual.longitude
      );

      setDistanciaCarro(metros);
      exibirFeedback('Distância atualizada com base no seu GPS.', 'sucesso');
    } catch (error) {
      exibirFeedback('Erro ao atualizar sua posição atual.', 'erro');
    } finally {
      setCarregando(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <StatusBanner mensagem={mensagemStatus} tipo={tipoMensagem} />

      {/* Cartão de Notificação Disparada */}
      {alertaDisparado ? (
        <View style={styles.notificacaoDisparadaCard}>
          <View style={styles.notificacaoTopo}>
            <View style={styles.notificacaoBadgeRow}>
              <Ionicons name="notifications" size={14} color="#FBBF24" />
              <Text style={styles.notificacaoBadge}>NOTIFICAÇÃO DE TEMPO</Text>
            </View>
            <TouchableOpacity onPress={() => setAlertaDisparado(false)}>
              <Text style={styles.fecharAlerta}>Dispensar</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.notificacaoTitulo}>Tempo do estacionamento!</Text>
          <Text style={styles.notificacaoCorpo}>
            Verifique seu veículo em: {vagaAtual?.referencia || 'vaga salva'}.
          </Text>
        </View>
      ) : null}

      {/* Card 1: Novo Registro de Estacionamento */}
      <View style={styles.card}>
        <View style={styles.cardHeaderRow}>
          <View style={styles.cardIconCircle}>
            <Ionicons name="pin" size={18} color="#2563EB" />
          </View>
          <View style={styles.cardHeaderTextos}>
            <Text style={styles.secaoTitulo}>Marcar Onde Estacionei</Text>
            <Text style={styles.secaoSubtitulo}>
              Capture o GPS atual e visualize no Google Maps
            </Text>
          </View>
        </View>

        <View style={styles.inputWrapper}>
          <Ionicons
            name="create-outline"
            size={18}
            color="#64748B"
            style={styles.inputIcon}
          />
          <TextInput
            style={styles.input}
            placeholder="Ex: Subsolo G2, Setor Azul, Vaga 14..."
            placeholderTextColor="#94A3B8"
            value={referencia}
            onChangeText={setReferencia}
          />
          {referencia.length > 0 ? (
            <TouchableOpacity onPress={() => setReferencia('')}>
              <Ionicons name="close-circle" size={18} color="#94A3B8" />
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={styles.chipsContainer}>
          {SUGESTOES_RAPIDAS.map((sugestao) => {
            const selecionado = referencia === sugestao;
            return (
              <TouchableOpacity
                key={sugestao}
                style={[styles.chip, selecionado && styles.chipAtivo]}
                onPress={() => setReferencia(sugestao)}
                activeOpacity={0.75}
              >
                <Text
                  style={[
                    styles.chipTexto,
                    selecionado && styles.chipTextoAtivo,
                  ]}
                >
                  {sugestao}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          style={styles.botaoPrimario}
          onPress={registrarEstacionamento}
          disabled={carregando}
          activeOpacity={0.85}
        >
          {carregando ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="locate" size={19} color="#FFFFFF" />
              <Text style={styles.botaoTexto}>Salvar Minha Vaga Atual</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Card 2: Vaga Ativa + Google Maps + Alerta + Distância */}
      {vagaAtual ? (
        <VagaCard vaga={vagaAtual} tituloSuperior="VAGA ATIVA NO MAPA">
          {/* Integração Google Maps */}
          <MapaPreviewCard
            latitude={vagaAtual.latitude}
            longitude={vagaAtual.longitude}
            referencia={vagaAtual.referencia}
            onErro={(msg) => exibirFeedback(msg, 'erro')}
          />

          <View style={styles.divisorHorizontal} />

          {/* Agendamento de Notificações */}
          <View style={styles.labelRow}>
            <Ionicons name="alarm-outline" size={16} color="#1E293B" />
            <Text style={styles.labelSecao}>Alerta de Tempo da Vaga</Text>
          </View>

          <View style={styles.linhaBotoes}>
            {[
              { seg: 10, rotulo: '10s (Teste)' },
              { seg: 1800, rotulo: '30 min' },
              { seg: 3600, rotulo: '1 hora' },
            ].map((opcao) => {
              const ativo = tempoSelecionado === opcao.rotulo;
              return (
                <TouchableOpacity
                  key={opcao.rotulo}
                  style={[styles.botaoTempo, ativo && styles.botaoTempoAtivo]}
                  onPress={() => agendarLembrete(opcao.seg, opcao.rotulo)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.botaoTempoTexto,
                      ativo && styles.botaoTempoTextoAtivo,
                    ]}
                  >
                    {opcao.rotulo}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {tempoSelecionado && segundosRestantes > 0 ? (
            <View style={styles.cronometroBox}>
              <View>
                <Text style={styles.cronometroLabel}>
                  CONTAGEM ATIVA ({tempoSelecionado})
                </Text>
                <Text style={styles.cronometroValor}>
                  {formatarCronometro(segundosRestantes)}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.botaoCancelarAlerta}
                onPress={cancelarLembrete}
              >
                <Ionicons name="close" size={14} color="#DC2626" />
                <Text style={styles.linkCancelar}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          ) : null}

          {/* Cálculo de Distância */}
          <TouchableOpacity
            style={styles.botaoSecundario}
            onPress={verificarDistancia}
            disabled={carregando}
            activeOpacity={0.85}
          >
            <Ionicons name="compass-outline" size={18} color="#FFFFFF" />
            <Text style={styles.botaoSecundarioTexto}>
              Calcular Distância até o Veículo
            </Text>
          </TouchableOpacity>

          {distanciaCarro !== null ? (
            <View style={styles.distanciaBox}>
              <Text style={styles.distanciaTitulo}>DISTÂNCIA ATÉ O VEÍCULO</Text>
              <Text style={styles.distanciaNumero}>
                {formatarDistancia(distanciaCarro)}
              </Text>
              <Text style={styles.distanciaSub}>
                {distanciaCarro <= 30
                  ? 'Você já está bem próximo ao carro'
                  : 'Use o botão "Rota a Pé" acima para navegar pelo Google Maps'}
              </Text>
            </View>
          ) : null}
        </VagaCard>
      ) : (
        <View style={styles.cardVazio}>
          <View style={styles.iconeVazio}>
            <Ionicons name="map" size={26} color="#2563EB" />
          </View>
          <Text style={styles.tituloVazio}>Nenhuma vaga marcada ainda</Text>
          <Text style={styles.textoVazio}>
            Toque em "Salvar Minha Vaga Atual" para exibir o mapa do Google Maps e ativar os alertas.
          </Text>
        </View>
      )}

      {/* Botão para Tela 2: Histórico */}
      <TouchableOpacity
        style={styles.botaoNavegacao}
        onPress={() => navigation.navigate('Historico')}
        activeOpacity={0.85}
      >
        <Ionicons name="list-outline" size={19} color="#FFFFFF" />
        <Text style={styles.botaoNavegacaoTexto}>
          Ver Histórico de Vagas ({totalHistorico})
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 18,
    paddingBottom: 34,
    backgroundColor: '#F1F5F9',
    flexGrow: 1,
  },
  notificacaoDisparadaCard: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 5,
    borderLeftColor: '#F59E0B',
    elevation: 6,
    shadowColor: '#0F172A',
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  notificacaoTopo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  notificacaoBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  notificacaoBadge: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FBBF24',
    letterSpacing: 0.8,
  },
  fecharAlerta: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94A3B8',
  },
  notificacaoTitulo: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 3,
  },
  notificacaoCorpo: {
    fontSize: 13,
    color: '#E2E8F0',
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 3,
    shadowColor: '#0F172A',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  cardIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  cardHeaderTextos: {
    flex: 1,
  },
  secaoTitulo: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  secaoSubtitulo: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 1,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: '#F8FAFC',
    marginBottom: 10,
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 11,
    fontSize: 14,
    color: '#0F172A',
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 14,
  },
  chip: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  chipAtivo: {
    backgroundColor: '#DBEAFE',
    borderColor: '#3B82F6',
  },
  chipTexto: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '600',
  },
  chipTextoAtivo: {
    color: '#1D4ED8',
  },
  botaoPrimario: {
    flexDirection: 'row',
    justifyContent: 'center',
    backgroundColor: '#2563EB',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    gap: 8,
    shadowColor: '#2563EB',
    shadowOpacity: 0.28,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  botaoTexto: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15,
    letterSpacing: 0.2,
  },
  divisorHorizontal: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 14,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  labelSecao: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1E293B',
  },
  linhaBotoes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  botaoTempo: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  botaoTempoAtivo: {
    backgroundColor: '#EFF6FF',
    borderColor: '#2563EB',
  },
  botaoTempoTexto: {
    color: '#334155',
    fontWeight: '700',
    fontSize: 13,
  },
  botaoTempoTextoAtivo: {
    color: '#1D4ED8',
  },
  cronometroBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    padding: 12,
    borderRadius: 12,
    marginTop: 12,
  },
  cronometroLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#B45309',
    letterSpacing: 0.5,
  },
  cronometroValor: {
    fontSize: 22,
    fontWeight: '800',
    color: '#92400E',
    marginTop: 2,
  },
  botaoCancelarAlerta: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 8,
    gap: 4,
  },
  linkCancelar: {
    color: '#DC2626',
    fontWeight: '700',
    fontSize: 12,
  },
  botaoSecundario: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 14,
    backgroundColor: '#0F766E',
    paddingVertical: 12,
    borderRadius: 11,
    alignItems: 'center',
    gap: 7,
  },
  botaoSecundarioTexto: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  distanciaBox: {
    marginTop: 12,
    backgroundColor: '#F0FDFA',
    borderWidth: 1,
    borderColor: '#99F6E4',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  distanciaTitulo: {
    fontSize: 10,
    fontWeight: '800',
    color: '#0F766E',
    letterSpacing: 0.6,
  },
  distanciaNumero: {
    fontSize: 24,
    fontWeight: '800',
    color: '#115E59',
    marginVertical: 2,
  },
  distanciaSub: {
    fontSize: 12,
    color: '#0D9488',
    fontWeight: '500',
    textAlign: 'center',
  },
  cardVazio: {
    backgroundColor: '#FFFFFF',
    padding: 24,
    borderRadius: 18,
    marginBottom: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  iconeVazio: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  tituloVazio: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 4,
  },
  textoVazio: {
    color: '#64748B',
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 19,
  },
  botaoNavegacao: {
    flexDirection: 'row',
    justifyContent: 'center',
    backgroundColor: '#0F172A',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    gap: 8,
  },
  botaoNavegacaoTexto: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
});
