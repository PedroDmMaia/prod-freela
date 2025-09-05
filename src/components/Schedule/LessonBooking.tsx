import React, { useState } from 'react';
import { Calendar, Clock, Plus, Minus, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { mockLessons, saveLessonsToStorage, addNotification, mockTeachers, mockSpecialDays } from '../../data/mockData';
import { Lesson } from '../../types';

interface LessonBookingProps {
  teacher: any;
  onClose: () => void;
  onConfirm: (bookings: any[]) => void;
}

export function LessonBooking({ teacher, onClose, onConfirm }: LessonBookingProps) {
  const { user } = useAuth();
  
  // Verificar se o professor está visível (não oculto pelo admin)
  if (teacher.isVisible === false && user?.role !== 'admin') {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4 text-center">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Professor Indisponível</h3>
          <p className="text-gray-600 mb-6">Este professor não está disponível para agendamentos no momento.</p>
          <button
            onClick={onClose}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    );
  }
  
  const [bookings, setBookings] = useState([
    {
      id: 1,
      date: '',
      startTime: '',
      endTime: '',
      duration: 90, // 90 minutes default
      isRecurring: false,
      recurrenceType: 'weekly' as 'weekly' | 'monthly',
      recurrenceCount: 4
    }
  ]);

  // Função para carregar disponibilidade do professor com persistência garantida
  const getTeacherAvailability = () => {
    // Primeiro tenta carregar do localStorage (configuração salva pelo professor)
    const storageKey = `eduScheduleAvailability_${teacher.id}`;
    const savedAvailability = localStorage.getItem(storageKey);
    
    console.log(`🔍 Buscando disponibilidade para professor ${teacher.id}:`, storageKey);
    
    if (savedAvailability) {
      try {
        const availability = JSON.parse(savedAvailability);
        console.log('✅ Disponibilidade encontrada:', availability);
        if (availability && availability.length > 0) {
          return availability;
        }
      } catch (error) {
        console.error('❌ Erro ao parsear disponibilidade:', error);
      }
    }
    
    console.log('⚠️ Nenhuma disponibilidade salva encontrada, usando padrão');
    
    // Se não encontrou disponibilidade salva, cria uma padrão e salva
    const defaultAvailability = [
      { id: 'default-1', dayOfWeek: 1, startTime: '08:00', endTime: '12:00', isAvailable: true },
      { id: 'default-2', dayOfWeek: 1, startTime: '14:00', endTime: '18:00', isAvailable: true },
      { id: 'default-3', dayOfWeek: 2, startTime: '08:00', endTime: '12:00', isAvailable: true },
      { id: 'default-4', dayOfWeek: 2, startTime: '14:00', endTime: '18:00', isAvailable: true },
      { id: 'default-5', dayOfWeek: 3, startTime: '08:00', endTime: '12:00', isAvailable: true },
      { id: 'default-6', dayOfWeek: 3, startTime: '14:00', endTime: '18:00', isAvailable: true },
      { id: 'default-7', dayOfWeek: 4, startTime: '08:00', endTime: '12:00', isAvailable: true },
      { id: 'default-8', dayOfWeek: 4, startTime: '14:00', endTime: '18:00', isAvailable: true },
      { id: 'default-9', dayOfWeek: 5, startTime: '08:00', endTime: '12:00', isAvailable: true },
      { id: 'default-10', dayOfWeek: 5, startTime: '14:00', endTime: '17:00', isAvailable: true }
    ];
    
    // Salva a disponibilidade padrão
    try {
      localStorage.setItem(storageKey, JSON.stringify(defaultAvailability));
      console.log('💾 Disponibilidade padrão salva para professor', teacher.id);
      return defaultAvailability;
    } catch (error) {
      console.error('❌ Erro ao salvar disponibilidade padrão:', error);
      return defaultAvailability;
    }
  };

  // Função melhorada para verificar se uma data está disponível
  const isDateAvailable = (dateString: string) => {
    if (!dateString) {
      console.log('❌ Data não fornecida');
      return false;
    }
    
    const date = new Date(dateString);
    const dayOfWeek = date.getDay();
    
    console.log(`🗓️ Verificando disponibilidade para ${dateString} (dia da semana: ${dayOfWeek})`);
    
    const teacherAvailability = getTeacherAvailability();
    console.log('📋 Disponibilidade do professor:', teacherAvailability);
    
    // Verifica se o professor tem disponibilidade para este dia da semana
    const hasAvailabilityForDay = teacherAvailability.some(slot => 
      slot.dayOfWeek === dayOfWeek && slot.isAvailable
    );
    
    if (!hasAvailabilityForDay) {
      console.log(`❌ Professor não tem disponibilidade para dia da semana ${dayOfWeek}`);
      return false;
    }
    
    // Verifica dias especiais (indisponíveis)
    const specialDays = mockSpecialDays.filter(day => 
      day.userId === teacher.id && day.type === 'unavailable'
    );
    const isSpecialDay = specialDays.some(day => day.date === dateString);
    
    if (isSpecialDay) {
      console.log(`❌ Data ${dateString} é um dia especial indisponível`);
      return false;
    }
    
    console.log(`✅ Data ${dateString} está disponível`);
    return true;
  };

  // Função melhorada para obter slots disponíveis
  const getAvailableSlots = (selectedDate?: string) => {
    if (!selectedDate) {
      console.log('❌ Data não selecionada');
      return [];
    }
    
    const date = new Date(selectedDate);
    const dayOfWeek = date.getDay();
    
    console.log(`🔍 Buscando slots para ${selectedDate} (dia ${dayOfWeek})`);
    
    const teacherAvailability = getTeacherAvailability();
    
    // Filtra slots disponíveis para o dia da semana específico
    const availableSlots = teacherAvailability.filter(slot => 
      slot.isAvailable && slot.dayOfWeek === dayOfWeek
    );
    
    console.log(`📅 Slots disponíveis encontrados:`, availableSlots);
    return availableSlots;
  };

  // Função melhorada para verificar se um horário específico está disponível
  const isTimeSlotAvailable = (dateString: string, startTime: string, duration: number) => {
    console.log(`⏰ Verificando horário ${startTime} para ${dateString} (duração: ${duration}min)`);
    
    if (!isDateAvailable(dateString)) {
      console.log('❌ Data não disponível');
      return false;
    }
    
    const date = new Date(dateString);
    const dayOfWeek = date.getDay();
    
    const teacherAvailability = getTeacherAvailability();
    
    if (teacherAvailability.length === 0) {
      console.log('❌ Professor não tem disponibilidade configurada');
      return false;
    }
    
    // Converte horário de início para minutos
    const [startHour, startMinute] = startTime.split(':').map(Number);
    const startMinutes = startHour * 60 + startMinute;
    const endMinutes = startMinutes + duration;
    
    console.log(`🕐 Horário solicitado: ${startTime} (${startMinutes}min) até ${Math.floor(endMinutes/60)}:${String(endMinutes%60).padStart(2,'0')} (${endMinutes}min)`);
    
    // Verifica se o horário se encaixa em alguma janela de disponibilidade
    const isAvailable = teacherAvailability.some(slot => {
      if (slot.dayOfWeek !== dayOfWeek || !slot.isAvailable) return false;
      
      const [slotStartHour, slotStartMinute] = slot.startTime.split(':').map(Number);
      const [slotEndHour, slotEndMinute] = slot.endTime.split(':').map(Number);
      const slotStartMinutes = slotStartHour * 60 + slotStartMinute;
      const slotEndMinutes = slotEndHour * 60 + slotEndMinute;
      
      const fits = startMinutes >= slotStartMinutes && endMinutes <= slotEndMinutes;
      console.log(`🔍 Slot ${slot.startTime}-${slot.endTime} (${slotStartMinutes}-${slotEndMinutes}min): ${fits ? '✅' : '❌'}`);
      return fits;
    });
    
    // Verifica conflitos com aulas já agendadas
    const existingLessons = mockLessons.filter(lesson => 
      lesson.teacherId === teacher.id && 
      lesson.date === dateString && 
      lesson.status === 'scheduled'
    );
    
    const hasConflict = existingLessons.some(lesson => {
      const [lessonStartHour, lessonStartMinute] = lesson.startTime.split(':').map(Number);
      const [lessonEndHour, lessonEndMinute] = lesson.endTime.split(':').map(Number);
      const lessonStartMinutes = lessonStartHour * 60 + lessonStartMinute;
      const lessonEndMinutes = lessonEndHour * 60 + lessonEndMinute;
      
      // Verifica sobreposição
      return !(endMinutes <= lessonStartMinutes || startMinutes >= lessonEndMinutes);
    });
    
    console.log(`🎯 Resultado final - Horário ${startTime}: ${isAvailable && !hasConflict ? '✅ DISPONÍVEL' : '❌ INDISPONÍVEL'}`);
    return isAvailable && !hasConflict;
  };

  // Função para gerar horários disponíveis para um slot
  const generateTimeOptions = (slot: any, selectedDate: string, duration: number) => {
    const options = [];
    
    console.log(`⚙️ Gerando opções de horário para slot ${slot.startTime}-${slot.endTime}`);
    
    const [startHour, startMinute] = slot.startTime.split(':').map(Number);
    const [endHour, endMinute] = slot.endTime.split(':').map(Number);
    
    let currentHour = startHour;
    let currentMinute = startMinute;
    
    const slotEndMinutes = endHour * 60 + endMinute;
    
    while (true) {
      const currentMinutes = currentHour * 60 + currentMinute;
      const lessonEndMinutes = currentMinutes + duration;
      
      // Para se não couber mais uma aula completa
      if (lessonEndMinutes > slotEndMinutes) break;
      
      const timeString = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`;
      
      // Verifica se este horário específico está disponível
      if (isTimeSlotAvailable(selectedDate, timeString, duration)) {
        options.push(timeString);
        console.log(`✅ Horário ${timeString} adicionado às opções`);
      }
      
      // Incrementa em 30 minutos
      currentMinute += 30;
      if (currentMinute >= 60) {
        currentMinute = 0;
        currentHour++;
      }
    }
    
    console.log(`📋 Opções finais geradas:`, options);
    return options;
  };

  const addBooking = () => {
    const newId = Math.max(...bookings.map(b => b.id)) + 1;
    setBookings([...bookings, {
      id: newId,
      date: '',
      startTime: '',
      endTime: '',
      duration: 90,
      isRecurring: false,
      recurrenceType: 'weekly' as 'weekly' | 'monthly',
      recurrenceCount: 4
    }]);
  };

  const removeBooking = (id: number) => {
    if (bookings.length > 1) {
      setBookings(bookings.filter(b => b.id !== id));
    }
  };

  const updateBooking = (id: number, field: string, value: string | number) => {
    setBookings(bookings.map(booking => {
      if (booking.id === id) {
        const updated = { ...booking, [field]: value };
        
        // Auto-calcula horário de fim quando horário de início ou duração muda
        if (field === 'startTime' || field === 'duration') {
          if (updated.startTime && updated.duration) {
            const [hours, minutes] = updated.startTime.split(':').map(Number);
            const startMinutes = hours * 60 + minutes;
            const endMinutes = startMinutes + updated.duration;
            const endHours = Math.floor(endMinutes / 60);
            const endMins = endMinutes % 60;
            updated.endTime = `${endHours.toString().padStart(2, '0')}:${endMins.toString().padStart(2, '0')}`;
          }
        }
        
        // Reset horário quando data muda
        if (field === 'date') {
          updated.startTime = '';
          updated.endTime = '';
        }
        
        return updated;
      }
      return booking;
    }));
  };

  const generateRecurringDates = (startDate: string, recurrenceType: 'weekly' | 'monthly', count: number) => {
    const dates = [startDate];
    const baseDate = new Date(startDate);
    
    for (let i = 1; i < count; i++) {
      const nextDate = new Date(baseDate);
      if (recurrenceType === 'weekly') {
        nextDate.setDate(baseDate.getDate() + (i * 7));
      } else {
        nextDate.setMonth(baseDate.getMonth() + i);
      }
      dates.push(nextDate.toISOString().split('T')[0]);
    }
    
    return dates;
  };

  const isValidBooking = (booking: any) => {
    if (!booking.date || !booking.startTime || !booking.endTime) return false;
    
    if (booking.isRecurring) {
      const dates = generateRecurringDates(booking.date, booking.recurrenceType, booking.recurrenceCount);
      return dates.every(date => isTimeSlotAvailable(date, booking.startTime, booking.duration));
    }
    
    return isTimeSlotAvailable(booking.date, booking.startTime, booking.duration);
  };

  const canConfirm = bookings.every(isValidBooking);

  const handleConfirm = () => {
    if (canConfirm) {
      const validBookings = bookings.filter(isValidBooking);
      
      console.log('🎯 Iniciando processo de agendamento...');
      console.log('📋 Agendamentos válidos:', validBookings.length);
      
      // Criar todas as novas aulas
      const newLessons: Lesson[] = [];
      
      validBookings.forEach(booking => {
        if (booking.isRecurring) {
          const dates = generateRecurringDates(booking.date, booking.recurrenceType, booking.recurrenceCount);
          dates.forEach((date, index) => {
            const lesson: Lesson = {
              id: Date.now().toString() + Math.random().toString(36).substr(2, 9) + index,
              teacherId: teacher.id,
              studentId: user?.id || '',
              subjectId: getSubjectId(teacher.subjects?.[0] || 'Matemática'),
              date: date,
              startTime: booking.startTime,
              endTime: booking.endTime,
              status: 'scheduled',
              price: teacher.hourlyRate * (booking.duration / 60),
              notes: `Aula ${booking.recurrenceType === 'weekly' ? 'semanal' : 'mensal'} de ${booking.duration} minutos (${index + 1}/${booking.recurrenceCount})`,
              meetingLink: `https://meet.google.com/${Math.random().toString(36).substr(2, 9)}`
            };
            newLessons.push(lesson);
            console.log('✅ Aula recorrente criada:', lesson);
          });
        } else {
          const lesson: Lesson = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            teacherId: teacher.id,
            studentId: user?.id || '',
            subjectId: getSubjectId(teacher.subjects?.[0] || 'Matemática'),
            date: booking.date,
            startTime: booking.startTime,
            endTime: booking.endTime,
            status: 'scheduled',
            price: teacher.hourlyRate * (booking.duration / 60),
            notes: `Aula de ${booking.duration} minutos`,
            meetingLink: `https://meet.google.com/${Math.random().toString(36).substr(2, 9)}`
          };
          newLessons.push(lesson);
          console.log('✅ Aula única criada:', lesson);
        }
      });
      
      console.log('💾 Novas aulas criadas:', newLessons.length);
      
      // Adicionar as novas aulas ao array global mockLessons
      newLessons.forEach(lesson => {
        mockLessons.push(lesson);
      });
      
      console.log('📚 Total de aulas após agendamento:', mockLessons.length);
      
      // Salvar no localStorage
      const existingLessons = [...mockLessons];
      saveLessonsToStorage(existingLessons);
      
      addNotification({
        title: 'Nova aula agendada',
        message: `${user?.name || 'Aluno'} agendou ${validBookings.length} aula${validBookings.length > 1 ? 's' : ''} com você`,
        type: 'info',
        timestamp: new Date().toISOString(),
        isRead: false,
        userId: teacher.id
      });
      
      // Mostra confirmação
      const totalPrice = validBookings.reduce((sum, booking) => sum + (teacher.hourlyRate * (booking.duration / 60)), 0);
      const totalLessons = validBookings.reduce((sum, booking) => {
        return sum + (booking.isRecurring ? booking.recurrenceCount : 1);
      }, 0);
      
      const modal = document.createElement('div');
      modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
      modal.innerHTML = `
        <div class="bg-white rounded-xl p-8 max-w-md mx-4 text-center shadow-2xl">
          <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
            </svg>
          </div>
          <h3 class="text-xl font-bold text-gray-900 mb-2">Agendamento Confirmado!</h3>
          <p class="text-gray-600 mb-4">${totalLessons} aula${totalLessons > 1 ? 's' : ''} agendada${totalLessons > 1 ? 's' : ''} com ${teacher.name}</p>
          <div class="bg-gray-50 rounded-lg p-4 mb-4">
            <p class="text-sm text-gray-600">Total: <span class="font-bold text-green-600">R$ ${totalPrice}</span></p>
            <p class="text-xs text-gray-500 mt-1">As aulas já aparecem na sua agenda</p>
          </div>
          <button onclick="this.parentElement.parentElement.remove()" class="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">
            OK
          </button>
        </div>
      `;
      document.body.appendChild(modal);
      
      setTimeout(() => {
        if (document.body.contains(modal)) {
          document.body.removeChild(modal);
        }
        onConfirm(validBookings);
      }, 5000);
    }
  };

  const getSubjectId = (subjectName: string) => {
    const subjectMap: { [key: string]: string } = {
      'Matemática': '1',
      'Física': '2', 
      'Química': '3',
      'Português': '4',
      'Literatura': '4',
      'Inglês': '5',
      'Biologia': '6'
    };
    return subjectMap[subjectName] || '1';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-gray-900">
            Agendar Aulas com {teacher.name}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="space-y-6">
          {bookings.map((booking, index) => (
            <div key={booking.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-medium text-gray-900">Aula {index + 1}</h4>
                {bookings.length > 1 && (
                  <button
                    onClick={() => removeBooking(booking.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Data</label>
                  <input
                    type="date"
                    value={booking.date}
                    onChange={(e) => updateBooking(booking.id, 'date', e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {booking.date && !isDateAvailable(booking.date) && (
                    <p className="text-sm text-red-600 mt-1">
                      Professor não disponível nesta data
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Duração</label>
                  <select
                    value={booking.duration}
                    onChange={(e) => updateBooking(booking.id, 'duration', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value={60}>1 hora (R$ {teacher.hourlyRate})</option>
                    <option value={90}>1h30 (R$ {teacher.hourlyRate * 1.5})</option>
                    <option value={120}>2 horas (R$ {teacher.hourlyRate * 2})</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Horário de Início</label>
                  <select
                    value={booking.startTime}
                    onChange={(e) => updateBooking(booking.id, 'startTime', e.target.value)}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      !booking.date || !isDateAvailable(booking.date) 
                        ? 'border-gray-200 bg-gray-100 cursor-not-allowed' 
                        : 'border-gray-300'
                    }`}
                    disabled={!booking.date || !isDateAvailable(booking.date)}
                  >
                    <option value="">Selecione...</option>
                    {booking.date && isDateAvailable(booking.date) && 
                      getAvailableSlots(booking.date).map(slot => 
                        generateTimeOptions(slot, booking.date, booking.duration).map(time => (
                          <option key={`${slot.id}-${time}`} value={time}>{time}</option>
                        ))
                      ).flat()
                    }
                  </select>
                  {booking.date && isDateAvailable(booking.date) && getAvailableSlots(booking.date).length === 0 && (
                    <p className="text-sm text-red-600 mt-1">
                      Professor não configurou disponibilidade para este dia da semana
                    </p>
                  )}
                </div>
              </div>

              {/* Opções de Recorrência */}
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3 mb-3">
                  <input
                    type="checkbox"
                    id={`recurring-${booking.id}`}
                    checked={booking.isRecurring}
                    onChange={(e) => updateBooking(booking.id, 'isRecurring', e.target.checked)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label htmlFor={`recurring-${booking.id}`} className="text-sm font-medium text-gray-700">
                    Repetir aula automaticamente
                  </label>
                </div>
                
                {booking.isRecurring && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Frequência</label>
                      <select
                        value={booking.recurrenceType}
                        onChange={(e) => updateBooking(booking.id, 'recurrenceType', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="weekly">Semanal</option>
                        <option value="monthly">Mensal</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Quantidade</label>
                      <select
                        value={booking.recurrenceCount}
                        onChange={(e) => updateBooking(booking.id, 'recurrenceCount', parseInt(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {[2, 3, 4, 5, 6, 8, 10, 12].map(count => (
                          <option key={count} value={count}>
                            {count} aulas ({booking.recurrenceType === 'weekly' ? `${count} semanas` : `${count} meses`})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>

              {booking.startTime && booking.endTime && (
                <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-blue-800">
                      <Clock className="h-4 w-4 inline mr-1" />
                      {booking.startTime} - {booking.endTime}
                      {booking.isRecurring && (
                        <span className="ml-2 text-xs">
                          ({booking.recurrenceType === 'weekly' ? 'Semanal' : 'Mensal'} × {booking.recurrenceCount})
                        </span>
                      )}
                    </span>
                    <span className="font-medium text-blue-900">
                      R$ {teacher.hourlyRate * (booking.duration / 60) * (booking.isRecurring ? booking.recurrenceCount : 1)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          ))}

          <button
            onClick={addBooking}
            className="w-full flex items-center justify-center space-x-2 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-300 hover:text-blue-600 transition-colors"
          >
            <Plus className="h-5 w-5" />
            <span>Adicionar mais uma aula</span>
          </button>

          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">Total do Agendamento</p>
                <p className="text-sm text-gray-600">
                  {bookings.reduce((sum, booking) => sum + (booking.isRecurring ? booking.recurrenceCount : 1), 0)} aula(s)
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-green-600">
                  R$ {bookings.reduce((sum, booking) => {
                    const lessonPrice = teacher.hourlyRate * (booking.duration / 60);
                    return sum + (lessonPrice * (booking.isRecurring ? booking.recurrenceCount : 1));
                  }, 0)}
                </p>
                <p className="text-sm text-gray-600">Pagamento na aula</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex space-x-3 mt-6">
          <button
            onClick={handleConfirm}
            disabled={!canConfirm}
            className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Confirmar Agendamento{bookings.length > 1 ? 's' : ''}
          </button>
          <button
            onClick={onClose}
            className="flex-1 bg-gray-300 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-400 transition-colors"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}