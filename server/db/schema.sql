-- Table: clothes
CREATE TABLE clothes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    storage_path TEXT,
    category TEXT,
    subtype TEXT,
    primary_color TEXT,
    pattern TEXT,
    fit TEXT,
    length TEXT,
    formality TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table: outfits
CREATE TABLE outfits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    occasion TEXT,
    styling_rationale TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table: outfit_items (Junction Table)
CREATE TABLE outfit_items (
    outfit_id UUID REFERENCES outfits(id) ON DELETE CASCADE,
    clothing_item_id UUID REFERENCES clothes(id) ON DELETE CASCADE,
    PRIMARY KEY (outfit_id, clothing_item_id)
);

-- Enable Row Level Security (RLS)
ALTER TABLE clothes ENABLE ROW LEVEL SECURITY;
ALTER TABLE outfits ENABLE ROW LEVEL SECURITY;
ALTER TABLE outfit_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies for clothes
CREATE POLICY "Users can view their own clothes" 
    ON clothes FOR SELECT 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own clothes" 
    ON clothes FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own clothes" 
    ON clothes FOR UPDATE 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own clothes" 
    ON clothes FOR DELETE 
    USING (auth.uid() = user_id);

-- RLS Policies for outfits
CREATE POLICY "Users can view their own outfits" 
    ON outfits FOR SELECT 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own outfits" 
    ON outfits FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own outfits" 
    ON outfits FOR UPDATE 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own outfits" 
    ON outfits FOR DELETE 
    USING (auth.uid() = user_id);

-- RLS Policies for outfit_items
CREATE POLICY "Users can view their own outfit items" 
    ON outfit_items FOR SELECT 
    USING (
        EXISTS (
            SELECT 1 FROM outfits 
            WHERE outfits.id = outfit_items.outfit_id 
            AND outfits.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert their own outfit items" 
    ON outfit_items FOR INSERT 
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM outfits 
            WHERE outfits.id = outfit_items.outfit_id 
            AND outfits.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update their own outfit items" 
    ON outfit_items FOR UPDATE 
    USING (
        EXISTS (
            SELECT 1 FROM outfits 
            WHERE outfits.id = outfit_items.outfit_id 
            AND outfits.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete their own outfit items" 
    ON outfit_items FOR DELETE 
    USING (
        EXISTS (
            SELECT 1 FROM outfits 
            WHERE outfits.id = outfit_items.outfit_id 
            AND outfits.user_id = auth.uid()
        )
    );
