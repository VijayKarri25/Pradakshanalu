package com.pradakshanalu.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.pradakshanalu.dao.GodSongRepository;
import com.pradakshanalu.model.GodSong;

@Component
public class DataInitializer implements CommandLineRunner {

    private final GodSongRepository godSongRepository;

    public DataInitializer(GodSongRepository godSongRepository) {
        this.godSongRepository = godSongRepository;
    }

    @Override
    public void run(String... args) {

        if (godSongRepository.count() > 0) {
            return;
        }

        /* ================= MONDAY – Lord Shiva ================= */

        godSongRepository.save(GodSong.builder()
                .godName("Lord Shiva")
                .songName("Om Namah Shivaya")
                .songUrl("/music/monday/om_namah_shivaya.mp3")
                .description("Sacred mantra dedicated to Lord Shiva")
                .dayOfWeek(GodSong.DayOfWeekEnum.MONDAY)
                .build());

        godSongRepository.save(GodSong.builder()
                .godName("Lord Shiva")
                .songName("Shiva Tandava Stotram")
                .songUrl("/music/monday/shiva_tandava.mp3")
                .description("Hymn describing the cosmic dance of Lord Shiva")
                .dayOfWeek(GodSong.DayOfWeekEnum.MONDAY)
                .build());

        godSongRepository.save(GodSong.builder()
                .godName("Lord Shiva")
                .songName("Maha Mrityunjaya Mantra")
                .songUrl("/music/monday/maha_mrityunjaya.mp3")
                .description("Great death-conquering mantra of Lord Shiva")
                .dayOfWeek(GodSong.DayOfWeekEnum.MONDAY)
                .build());

        godSongRepository.save(GodSong.builder()
                .godName("Lord Shiva")
                .songName("Rameshwaray Shiv Rameshwaray")
                .songUrl("/music/monday/rameshwaray_shiv.mp3")
                .description("Devotional song praising Lord Shankara")
                .dayOfWeek(GodSong.DayOfWeekEnum.MONDAY)
                .build());

        godSongRepository.save(GodSong.builder()
                .godName("Lord Shiva")
                .songName("Om chanting")
                .songUrl("/music/monday/om_om_om.mp3")
                .description("Devotional song praising Lord Shankara")
                .dayOfWeek(GodSong.DayOfWeekEnum.MONDAY)
                .build());


        /* ================= TUESDAY – Hanuman / Subramanyam ================= */

        godSongRepository.save(GodSong.builder()
                .godName("Lord Hanuman")
                .songName("Hanuman Chalisa")
                .songUrl("/music/tuesday/hanuman/hanuman_chalisa.mp3")
                .description("Forty verses in praise of Lord Hanuman")
                .dayOfWeek(GodSong.DayOfWeekEnum.TUESDAY)
                .build());

        godSongRepository.save(GodSong.builder()
                .godName("Lord Hanuman")
                .songName("Sri Anjaneyam")
                .songUrl("/music/tuesday/hanuman/anjaneyam.mp3")
                .description("Powerful hymn dedicated to Lord Hanuman")
                .dayOfWeek(GodSong.DayOfWeekEnum.TUESDAY)
                .build());

        godSongRepository.save(GodSong.builder()
                .godName("Lord Subramanyam")
                .songName("Subramanya Astakam")
                .songUrl("/music/tuesday/subramanyam/subramanya_astakam.mp3")
                .description("Eight verses in praise of Lord Subramanyam")
                .dayOfWeek(GodSong.DayOfWeekEnum.TUESDAY)
                .build());

        godSongRepository.save(GodSong.builder()
                .godName("Lord Subramanyam")
                .songName("Om Saravanabavaya Namah")
                .songUrl("/music/tuesday/subramanyam/om_saravanabava.mp3")
                .description("Devotional chant for Lord Subramanyam")
                .dayOfWeek(GodSong.DayOfWeekEnum.TUESDAY)
                .build());


        /* ================= WEDNESDAY – Ganesha / Ayyappa ================= */

        godSongRepository.save(GodSong.builder()
                .godName("Lord Ganesha")
                .songName("Om Gan Ganpataye Namah")
                .songUrl("/music/wednesday/vinayaka/om_gan_ganpataye.mp3")
                .description("Hymn describing the form of Lord Ganesha")
                .dayOfWeek(GodSong.DayOfWeekEnum.WEDNESDAY)
                .build());

        godSongRepository.save(GodSong.builder()
                .godName("Lord Ayyappa")
                .songName("Harivarasanam Harihivardanam")
                .songUrl("/music/wednesday/ayyappa/harivarasanam.mp3")
                .description("Hymn describing and Praising Lord Ayyappa")
                .dayOfWeek(GodSong.DayOfWeekEnum.WEDNESDAY)
                .build());

        godSongRepository.save(GodSong.builder()
                .godName("Lord Ayyappa")
                .songName("Om Om Ayyappa Omkara")
                .songUrl("/music/wednesday/ayyappa/om_om_ayyappa_omkara.mp3")
                .description("Devotional chant for Lord Ayyappa")
                .dayOfWeek(GodSong.DayOfWeekEnum.WEDNESDAY)
                .build());


        /* ================= THURSDAY – Sai Baba / Guru Datta ================= */

        godSongRepository.save(GodSong.builder()
                .godName("Lord Sai Baba")
                .songName("Om Sri Sainathay")
                .songUrl("/music/thursday/saibaba/om_sri_sainathay.mp3")
                .description("Hymn praising Lord Sai Baba as Om Sri Sainathay")
                .dayOfWeek(GodSong.DayOfWeekEnum.THURSDAY)
                .build());

        godSongRepository.save(GodSong.builder()
                .godName("Lord Sai Baba")
                .songName("Om Sai Namo Namah")
                .songUrl("/music/thursday/saibaba/saibaba.mp3")
                .description("Devotional chant for Lord Sai Baba")
                .dayOfWeek(GodSong.DayOfWeekEnum.THURSDAY)
                .build());

        godSongRepository.save(GodSong.builder()
                .godName("Guru Datta")
                .songName("Datta Mantram")
                .songUrl("/music/thursday/gurudatta/datta_mantra.mp3")
                .description("Powerful hymn dedicated to Lord Guru Datta")
                .dayOfWeek(GodSong.DayOfWeekEnum.THURSDAY)
                .build());


        /* ================= FRIDAY – Lakshmi / Durga ================= */

        godSongRepository.save(GodSong.builder()
                .godName("Goddess Lakshmi")
                .songName("Om Mahalakshmi Namah")
                .songUrl("/music/friday/lakshmi/mahalakshmi.mp3")
                .description("Praise of Goddess Mahalakshmi")
                .dayOfWeek(GodSong.DayOfWeekEnum.FRIDAY)
                .build());

        godSongRepository.save(GodSong.builder()
                .godName("Goddess Durga")
                .songName("Ayigiri Nandini")
                .songUrl("/music/friday/durga/ayigiri_nandini.mp3")
                .description("Devotional song for Goddess Durga")
                .dayOfWeek(GodSong.DayOfWeekEnum.FRIDAY)
                .build());

        godSongRepository.save(GodSong.builder()
                .godName("Goddess Durga")
                .songName("Gayatri Mantra")
                .songUrl("/music/friday/durga/gayatri_mantra.mp3")
                .description("Devotional song praising Goddess Durga")
                .dayOfWeek(GodSong.DayOfWeekEnum.FRIDAY)
                .build());


        /* ================= SATURDAY – Vishnu / Shani ================= */

        
        godSongRepository.save(GodSong.builder()
                .godName("Lord Vishnu")
                .songName("Tirumala Vasa Sri Venatesa")
                .songUrl("/music/saturday/vishnu/tirumala_vasa.mp3")
                .description("Hymn praising Lord Vishnu as Tirumala Vasa Sri Venatesa")
                .dayOfWeek(GodSong.DayOfWeekEnum.SATURDAY)
                .build());

        godSongRepository.save(GodSong.builder()
                .godName("Lord Vishnu")
                .songName("Om Namo Venkateshaya Namah")
                .songUrl("/music/saturday/vishnu/om_namo_venkateshaya.mp3")
                .description("Salutations to Lord Narayana")
                .dayOfWeek(GodSong.DayOfWeekEnum.SATURDAY)
                .build());

        godSongRepository.save(GodSong.builder()
                .godName("Lord Vishnu")
                .songName("Srinivasa Govinda")
                .songUrl("/music/saturday/vishnu/srinivasa_govinda.mp3")
                .description("Hymn praising Lord Vishnu as Srinivasa Govinda")
                .dayOfWeek(GodSong.DayOfWeekEnum.SATURDAY)
                .build());

        godSongRepository.save(GodSong.builder()
                .godName("Lord Shani")
                .songName("Shani Mantra")
                .songUrl("/music/saturday/shani/shani_mantra.mp3")
                .description("Mantra for Lord Shani")
                .dayOfWeek(GodSong.DayOfWeekEnum.SATURDAY)
                .build());


        /* ================= SUNDAY – Surya ================= */

        godSongRepository.save(GodSong.builder()
                .godName("Lord Surya")
                .songName("Surya Mantra")
                .songUrl("/music/sunday/surya_mantra.mp3")
                .description("Mantra dedicated to Lord Surya")
                .dayOfWeek(GodSong.DayOfWeekEnum.SUNDAY)
                .build());

        godSongRepository.save(GodSong.builder()
                .godName("Lord Surya")
                .songName("Suprabatam")
                .songUrl("/music/sunday/suprabatam.mp3")
                .description("Salutations to Lord Surya")
                .dayOfWeek(GodSong.DayOfWeekEnum.SUNDAY)
                .build());
    }
}
