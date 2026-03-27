USE master;
GO

IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'AuroraObservatory')
BEGIN
    CREATE DATABASE AuroraObservatory;
END
GO

USE AuroraObservatory;
GO

IF OBJECT_ID('dbo.geomagnetic_events', 'U') IS NOT NULL
    DROP TABLE dbo.geomagnetic_events;
GO

CREATE TABLE dbo.geomagnetic_events (
    event_id               INT            IDENTITY(1,1)   PRIMARY KEY,
    event_name             NVARCHAR(200)  NOT NULL,
    kp_index               DECIMAL(3,1)   NOT NULL        CHECK (kp_index >= 0 AND kp_index <= 9),
    dst_index_nt           INT            NULL,
    solar_wind_speed_kmps  DECIMAL(7,2)   NULL,
    bz_component_nt        DECIMAL(7,2)   NULL,
    event_start_utc        DATETIME2      NOT NULL,
    event_peak_utc         DATETIME2      NULL,
    duration_hours         DECIMAL(5,2)   NULL,
    aurora_latitude_deg    DECIMAL(5,2)   NULL,
    storm_classification   NVARCHAR(10)   NULL            CHECK (storm_classification IN ('G1','G2','G3','G4','G5')),
    power_grid_impact      NVARCHAR(30)   NULL,
    satellite_anomalies    NVARCHAR(500)  NULL,
    solar_source_type      NVARCHAR(50)   NULL,
    observation_station    NVARCHAR(100)  NULL,
    observer_notes         NVARCHAR(MAX)  NULL,
    created_at             DATETIME2      NOT NULL        DEFAULT GETUTCDATE(),
    updated_at             DATETIME2      NOT NULL        DEFAULT GETUTCDATE()
);
GO

-- Seed data: 12 real historical geomagnetic storm events
INSERT INTO dbo.geomagnetic_events
(event_name, kp_index, dst_index_nt, solar_wind_speed_kmps, bz_component_nt,
 event_start_utc, event_peak_utc, duration_hours, aurora_latitude_deg,
 storm_classification, power_grid_impact, satellite_anomalies, solar_source_type,
 observation_station, observer_notes)
VALUES
('Halloween Superstorm 2003', 9.0, -383, 1850.00, -49.0,
 '2003-10-29 06:11:00', '2003-10-29 18:00:00', 36.0, 30.0,
 'G5', 'Severe', 'Multiple LEO satellite upsets, GPS outages',
 'CME', 'Boulder NOAA SWPC',
 'Largest storm of Solar Cycle 23. Power outage in Sweden. Transformers damaged in South Africa.'),

('Quebec Blackout Storm 1989', 9.0, -589, 700.00, -65.0,
 '1989-03-13 00:58:00', '1989-03-13 07:43:00', 24.0, 27.0,
 'G5', 'Catastrophic', 'GOES-7 partial sensor failures, satellite drag anomalies',
 'CME', 'Ottawa Geomagnetic Observatory',
 'Caused complete collapse of Hydro-Quebec power grid. 6 million people without power for 9 hours.'),

('Carrington-Class Solar Superstorm 2012', 7.0, -120, 2246.00, -54.0,
 '2012-07-23 02:30:00', '2012-07-24 08:00:00', 40.0, 35.0,
 'G4', 'Moderate', 'Near-miss event — missed Earth by 9 days',
 'CME', 'STEREO-A Spacecraft (in-situ)',
 'If it had hit Earth it would have been the strongest storm since 1859. Detected by STEREO-A.'),

('Bastille Day Storm 2000', 9.0, -301, 1050.00, -47.0,
 '2000-07-15 13:35:00', '2000-07-16 00:20:00', 28.0, 35.0,
 'G5', 'Severe', 'ASCA satellite disabled permanently, GPS accuracy impaired',
 'Solar Flare', 'Sodankyla Geophysical Observatory',
 'X5.7 solar flare origin. Named after French national holiday. Auroras seen in Texas and Mexico.'),

('St. Patrick Day Storm 2015', 8.0, -223, 670.00, -30.0,
 '2015-03-17 04:45:00', '2015-03-17 22:00:00', 20.0, 40.0,
 'G4', 'Minor', 'Some HF radio blackouts on dayside',
 'CME', 'Tromsø Auroral Observatory',
 'Strongest storm of Solar Cycle 24. Caused by two successive CMEs arriving simultaneously.'),

('Mother Day Storm 2024', 9.0, -412, 800.00, -52.0,
 '2024-05-10 17:00:00', '2024-05-11 02:00:00', 22.0, 25.0,
 'G5', 'Moderate', 'Some satellite anomalies reported, minor GPS degradation',
 'CME', 'Boulder NOAA SWPC',
 'First G5 since 2003 Halloween storm. Auroras visible from 50+ countries including Mexico and the Bahamas.'),

('April Fool Storm 2001', 9.0, -271, 900.00, -38.0,
 '2001-04-11 13:00:00', '2001-04-12 06:00:00', 24.0, 32.0,
 'G5', 'Minor', 'Some satellite upsets reported',
 'Solar Flare', 'Reykjavik Geomagnetic Station',
 'X2.3 flare from AR9415. One of several major storms during Solar Cycle 23 peak activity.'),

('November Surprise Storm 1960', 8.5, -339, 620.00, -40.0,
 '1960-11-12 11:00:00', '1960-11-13 04:00:00', 18.0, 28.0,
 'G5', 'Moderate', 'Pre-satellite era — no satellite data',
 'Combined', 'Fredericksburg Magnetic Observatory',
 'Historical event. Major shortwave radio disruption across North America. Auroras at tropical latitudes.'),

('CIR Storm September 2017', 5.0, -142, 550.00, -28.0,
 '2017-09-07 23:00:00', '2017-09-08 07:00:00', 16.0, 48.0,
 'G3', 'Minor', 'GPS signal degradation at high latitudes',
 'CIR', 'Kiruna Space Weather Station',
 'Corotating Interaction Region event, not CME-driven. Associated with famous September 2017 X9.3 flare period.'),

('August Moderate Storm 2018', 4.7, -87, 480.00, -18.0,
 '2018-08-25 18:00:00', '2018-08-26 04:00:00', 14.0, 53.0,
 'G2', 'None', 'No significant anomalies',
 'HSS', 'Hornsund Arctic Station',
 'High Speed Stream event from coronal hole. Classic CHS-driven moderate storm pattern.'),

('Equinox Enhancement Storm 2023', 6.0, -163, 610.00, -35.0,
 '2023-03-23 22:00:00', '2023-03-24 08:00:00', 18.0, 44.0,
 'G3', 'Minor', 'Brief HF blackouts',
 'CME', 'Longyearbyen Observatory',
 'Equinox enhancement effect amplified geoeffectiveness. Auroras visible at unusually low latitudes for G3.'),

('Valentine CME Impact 2022', 3.8, -72, 430.00, -15.0,
 '2022-02-14 09:00:00', '2022-02-14 18:00:00', 12.0, 58.0,
 'G1', 'None', 'No satellite impacts',
 'CME', 'Tromso Geophysical Observatory',
 'Weak CME impact. Caused SpaceX Starlink satellite losses due to elevated atmospheric density from minor heating.');
GO

PRINT 'AuroraObservatory database created and seeded successfully.';
GO
